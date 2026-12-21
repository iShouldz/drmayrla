import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { cms } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Agenda | Dra. Mayrla Milene",
  description:
    "Consulte os horários ocupados e a disponibilidade registrada na agenda clínica.",
};

type AgendaProfile = {
  name: string;
  cro: string;
  whatsapp: string;
};

export default async function AgendaPage() {
  const entry = await cms.getEntry("profile", "marina-almeida");
  if (!entry) notFound();

  const profile = entry.data as AgendaProfile;

  return (
    <main className="agenda-page">
      <header className="site-header agenda-site-header">
        <a className="brand" href="/" aria-label="Voltar ao portfólio">
          <span className="brand-monogram">
            M<span>.</span>
          </span>
          <span className="brand-copy">
            <strong>{profile.name}</strong>
            <small>{profile.cro}</small>
          </span>
        </a>
        <p className="agenda-header-note">Agenda clínica</p>
        <a
          className="button button-dark agenda-header-booking"
          href={`https://wa.me/${profile.whatsapp}`}
          target="_blank"
          rel="noreferrer"
        >
          Agendar consulta
        </a>
      </header>

      <section className="agenda-intro section-wrap">
        <p className="eyebrow">Disponibilidade sincronizada</p>
        <h1 className="font-serif">Uma visão clara da agenda.</h1>
        <p>Selecione uma data para consultar os horários ocupados.</p>
      </section>

      <div className="availability-wrap">
        <AvailabilityCalendar whatsapp={profile.whatsapp} />
        <p className="agenda-privacy-note">
          A agenda é atualizada automaticamente. A ausência de horários ocupados
          não confirma disponibilidade; consulte pelo WhatsApp.
        </p>
      </div>

      <footer className="agenda-footer section-wrap">
        <a className="text-link" href="/">
          Voltar ao portfólio
        </a>
        <span>Horários apresentados no fuso de Recife.</span>
      </footer>
    </main>
  );
}
