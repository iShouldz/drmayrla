"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";

type BusyInterval = {
  start: string;
  end: string;
  allDay: boolean;
  location?: string;
};

type AgendaResponse = {
  configured: boolean;
  month: string;
  days: Record<string, BusyInterval[]>;
};

const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const localDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Recife",
  hour: "2-digit",
  minute: "2-digit",
});

function dateKey(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function dateFromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

function formatMonth(year: number, monthIndex: number) {
  return monthFormatter.format(new Date(Date.UTC(year, monthIndex, 15, 12)));
}

function formatDate(key: string) {
  return localDateFormatter.format(dateFromKey(key));
}

function formatTime(iso: string) {
  return timeFormatter.format(new Date(iso));
}

function getCurrentDateKey() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Recife",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return dateKey(value("year"), value("month") - 1, value("day"));
}

async function fetchAgenda(url: string): Promise<AgendaResponse> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("calendar_unavailable");
  return response.json();
}

export function AvailabilityCalendar({ whatsapp }: { whatsapp: string }) {
  const today = getCurrentDateKey();
  const [selectedDate, setSelectedDate] = useState(today);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const [year, month] = today.split("-").map(Number);
    return { year, monthIndex: month - 1 };
  });

  const monthKey = `${visibleMonth.year}-${String(visibleMonth.monthIndex + 1).padStart(2, "0")}`;
  const { data, error, isLoading } = useSWR<AgendaResponse>(
    `/api/agenda?month=${monthKey}`,
    fetchAgenda,
    { refreshInterval: 300_000, revalidateOnFocus: true },
  );

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(visibleMonth.year, visibleMonth.monthIndex, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(visibleMonth.year, visibleMonth.monthIndex + 1, 0)).getUTCDate();
    const leadingCells = firstDay;
    const cellCount = Math.ceil((leadingCells + daysInMonth) / 7) * 7;

    return Array.from({ length: cellCount }, (_, index) => {
      const day = index - leadingCells + 1;
      if (day < 1 || day > daysInMonth) return null;
      return { day, key: dateKey(visibleMonth.year, visibleMonth.monthIndex, day) };
    });
  }, [visibleMonth]);

  const selectedIntervals = data?.days[selectedDate] ?? [];
  const selectedDateLabel = formatDate(selectedDate);
  const whatsappMessage = encodeURIComponent(
    `Olá! Gostaria de consultar um horário para ${selectedDateLabel}.`,
  );
  const whatsappHref = `https://wa.me/${whatsapp}?text=${whatsappMessage}`;

  const changeMonth = (offset: number) => {
    const nextMonth = new Date(
      Date.UTC(visibleMonth.year, visibleMonth.monthIndex + offset, 1),
    );
    const year = nextMonth.getUTCFullYear();
    const monthIndex = nextMonth.getUTCMonth();
    const selectedDay = Number(selectedDate.slice(-2));
    const daysInNextMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

    setVisibleMonth({ year, monthIndex });
    setSelectedDate(dateKey(year, monthIndex, Math.min(selectedDay, daysInNextMonth)));
  };

  return (
    <section className="availability-panel" aria-label="Calendário de disponibilidade">
      <div className="availability-calendar-column">
        <div className="calendar-toolbar">
          <div>
            <p className="eyebrow">Agenda clínica</p>
            <h2 className="font-serif">{formatMonth(visibleMonth.year, visibleMonth.monthIndex)}</h2>
          </div>
          <div className="calendar-month-controls" aria-label="Navegar pelos meses">
            <button
              type="button"
              className="calendar-month-button"
              aria-label="Mês anterior"
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className="calendar-month-button"
              aria-label="Próximo mês"
              onClick={() => changeMonth(1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <table className="availability-grid">
          <caption className="sr-only">Dias do mês e horários ocupados</caption>
          <thead>
            <tr>
              {weekdays.map((weekday) => (
                <th scope="col" key={weekday}>
                  <span aria-hidden="true">{weekday}</span>
                  <span className="sr-only">{weekday === "Seg" ? "Segunda-feira" : weekday === "Ter" ? "Terça-feira" : weekday === "Qua" ? "Quarta-feira" : weekday === "Qui" ? "Quinta-feira" : weekday === "Sex" ? "Sexta-feira" : weekday === "Sáb" ? "Sábado" : "Domingo"}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: calendarCells.length / 7 }, (_, rowIndex) => (
              <tr key={`${monthKey}-week-${rowIndex}`}>
                {calendarCells.slice(rowIndex * 7, rowIndex * 7 + 7).map((cell, cellIndex) => {
                  if (!cell) return <td key={`${monthKey}-empty-${rowIndex}-${cellIndex}`} />;

                  const intervals = data?.days[cell.key] ?? [];
                  const occupied = intervals.length > 0;
                  const isSelected = selectedDate === cell.key;
                  const dayDescription = occupied
                    ? "com horários ocupados"
                    : data?.configured
                      ? "sem bloqueios registrados"
                      : "sem dados de disponibilidade";

                  return (
                    <td key={cell.key}>
                      <button
                        type="button"
                        className={`calendar-day${isSelected ? " is-selected" : ""}`}
                        aria-pressed={isSelected}
                        aria-current={today === cell.key ? "date" : undefined}
                        aria-label={`${formatDate(cell.key)}, ${dayDescription}`}
                        onClick={() => setSelectedDate(cell.key)}
                      >
                        <span>{cell.day}</span>
                        {data?.configured ? (
                          <span
                            className={`calendar-day-marker${occupied ? " is-occupied" : " is-clear"}`}
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {data?.configured ? (
          <div className="calendar-legend" aria-label="Legenda do calendário">
            <span>
              <i className="legend-marker is-occupied" aria-hidden="true" />
              Com horário ocupado
            </span>
            <span>
              <i className="legend-marker is-clear" aria-hidden="true" />
              Sem bloqueios registrados
            </span>
          </div>
        ) : null}
      </div>

      <aside className="availability-details" aria-live="polite">
        <div className="availability-details-heading">
          <p className="eyebrow">Dia selecionado</p>
          <h3 className="font-serif">{selectedDateLabel}</h3>
          <p className="availability-timezone">Horários locais · Recife</p>
        </div>

        {isLoading ? (
          <p className="agenda-message" role="status">Carregando a agenda…</p>
        ) : error ? (
          <p className="agenda-message" role="alert">
            Não foi possível consultar a agenda agora. Tente novamente em alguns minutos.
          </p>
        ) : !data?.configured ? (
          <p className="agenda-message" role="status">
            A agenda ainda não foi conectada. Os dias serão atualizados quando o endereço iCal for configurado.
          </p>
        ) : selectedIntervals.length > 0 ? (
          <>
            <p className="agenda-summary">Horários ocupados nesta data</p>
            <ul className="busy-times-list">
              {selectedIntervals.map((interval, index) => (
                <li key={`${interval.start}-${index}`}>
                  <span className="busy-time-dot" aria-hidden="true" />
                  <span className="busy-time-details">
                    <span>
                      {interval.allDay
                        ? "Dia reservado"
                        : `${formatTime(interval.start)} – ${formatTime(interval.end)}`}
                    </span>
                    {interval.location ? (
                      <span className="busy-time-location">
                        <MapPin aria-hidden="true" />
                        {interval.location}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="agenda-message">
            Nenhum bloqueio registrado nesta data. A ausência de bloqueios não garante atendimento; confirme pelo WhatsApp.
          </p>
        )}

        <a className="button button-dark availability-booking" href={whatsappHref} target="_blank" rel="noreferrer">
          Consultar pelo WhatsApp <ArrowUpRight aria-hidden="true" />
        </a>
      </aside>
    </section>
  );
}
