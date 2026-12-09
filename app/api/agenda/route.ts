import ical, { type VEvent, type VFreebusy } from "node-ical";

const TIME_ZONE = "America/Recife";
const MAX_FEED_BYTES = 2_000_000;
const DAY_MS = 24 * 60 * 60 * 1000;

type BusyInterval = {
  start: string;
  end: string;
  allDay: boolean;
  location?: string;
};

function normalizeLocation(value: unknown) {
  if (typeof value !== "string") return undefined;

  const location = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160)
    .trim();

  return location || undefined;
}

function dateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);

  return { year: value("year"), month: value("month"), day: value("day") };
}

function dateKey(date: Date) {
  const { year, month, day } = dateParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function localMidnightUtc(year: number, monthIndex: number, day: number) {
  const utcGuess = Date.UTC(year, monthIndex, day);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(utcGuess));
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const representedAsUtc = Date.UTC(
    value("year"),
    value("month") - 1,
    value("day"),
    value("hour"),
    value("minute"),
    value("second"),
  );

  return new Date(utcGuess - (representedAsUtc - utcGuess));
}

function nextLocalDay(date: Date) {
  const { year, month, day } = dateParts(date);
  return localMidnightUtc(year, month - 1, day + 1);
}

function getGoogleIcalUrl(value: string) {
  try {
    const url = new URL(value);
    const validPath = /^\/calendar\/ical\/[^/]+\/(?:public|private-[A-Za-z0-9_-]+)\/basic\.ics$/.test(url.pathname);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "calendar.google.com" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !validPath
    ) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

function isValidDate(value: Date | undefined): value is Date {
  return value instanceof Date && Number.isFinite(value.getTime());
}

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") ?? "";
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);

  if (!match) {
    return Response.json({ error: "invalid_month" }, { status: 400 });
  }

  const year = Number(match[1]);
  const monthNumber = Number(match[2]);

  if (year < 2000 || year > 2100) {
    return Response.json({ error: "invalid_month" }, { status: 400 });
  }

  const configuredUrl = process.env.GOOGLE_CALENDAR_ICS_URL;
  if (!configuredUrl) {
    return Response.json({ configured: false, month, days: {} });
  }

  const source = getGoogleIcalUrl(configuredUrl);
  if (!source) {
    return Response.json({ error: "calendar_source_unavailable" }, { status: 503 });
  }

  try {
    const response = await fetch(source, {
      headers: { Accept: "text/calendar, text/plain;q=0.9" },
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      return Response.json({ error: "calendar_source_unavailable" }, { status: 502 });
    }

    const contentLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_FEED_BYTES) {
      return Response.json({ error: "calendar_source_unavailable" }, { status: 502 });
    }

    const ics = await response.text();
    if (!ics || new TextEncoder().encode(ics).byteLength > MAX_FEED_BYTES) {
      return Response.json({ error: "calendar_source_unavailable" }, { status: 502 });
    }

    const calendar = await ical.async.parseICS(ics);
    const monthStart = localMidnightUtc(year, monthNumber - 1, 1);
    const monthEnd = localMidnightUtc(year, monthNumber, 1);
    const expandFrom = new Date(monthStart.getTime() - DAY_MS);
    const expandTo = new Date(monthEnd.getTime() + DAY_MS);
    const days: Record<string, BusyInterval[]> = {};

    const addBusyInterval = (start: Date, end: Date, allDay: boolean, location?: string) => {
      if (!isValidDate(start) || !isValidDate(end) || end <= start) return;

      const clippedStart = Math.max(start.getTime(), monthStart.getTime());
      const clippedEnd = Math.min(end.getTime(), monthEnd.getTime());
      if (clippedEnd <= clippedStart) return;

      const firstDay = dateParts(new Date(clippedStart));
      let dayCursor = localMidnightUtc(firstDay.year, firstDay.month - 1, firstDay.day);

      while (dayCursor.getTime() < clippedEnd) {
        const key = dateKey(dayCursor);
        const followingDay = nextLocalDay(dayCursor);

        if (key.startsWith(`${month}-`)) {
          const intervalStart = Math.max(start.getTime(), dayCursor.getTime());
          const intervalEnd = Math.min(end.getTime(), followingDay.getTime());
          days[key] ??= [];
          days[key].push({
            start: new Date(intervalStart).toISOString(),
            end: new Date(intervalEnd).toISOString(),
            allDay,
            location,
          });
        }

        dayCursor = followingDay;
      }
    };

    const events = Object.values(calendar).filter(
      (item): item is VEvent => item?.type === "VEVENT",
    );

    for (const event of events) {
      if (
        event.status === "CANCELLED" ||
        event.transparency === "TRANSPARENT" ||
        event.recurrenceid ||
        !isValidDate(event.start) ||
        !isValidDate(event.end)
      ) {
        continue;
      }

      const occurrences = event.rrule
        ? ical.expandRecurringEvent(event, {
            from: expandFrom,
            to: expandTo,
            expandOngoing: true,
            maxIterations: 2_000,
          })
        : [
            {
              start: event.start,
              end: event.end,
              isFullDay: event.datetype === "date" || event.start.dateOnly === true,
            },
          ];

      for (const occurrence of occurrences) {
        addBusyInterval(
          occurrence.start,
          occurrence.end,
          occurrence.isFullDay,
          normalizeLocation(event.location),
        );
      }
    }

    const freebusyEntries = Object.values(calendar).filter(
      (item): item is VFreebusy => item?.type === "VFREEBUSY",
    );

    for (const entry of freebusyEntries) {
      for (const period of entry.freebusy ?? []) {
        if (period.type !== "FREE") {
          addBusyInterval(period.start, period.end, false);
        }
      }
    }

    for (const intervals of Object.values(days)) {
      intervals.sort((left, right) => left.start.localeCompare(right.start));
    }

    return Response.json({ configured: true, month, days });
  } catch {
    return Response.json({ error: "calendar_source_unavailable" }, { status: 502 });
  }
}
