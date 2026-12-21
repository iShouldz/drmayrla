"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  MapPinned,
  Menu,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { TestimonialsCarousel } from "@/components/testimonials-carousel";

type PracticeLocation = {
  name: string;
  address: string;
  hours: string;
};

type Profile = {
  name: string;
  cro: string;
  role: string;
  headline: string;
  introduction: string;
  portrait: string;
  curriculum?: string;
  whatsapp: string;
  email: string;
  linkedin: string;
  instagram: string;
  location: string;
  locations?: PracticeLocation[];
  education: string[];
  specializations: string[];
  immersionCourses: string[];
  competencies: string[];
  clinicalMaterials?: string[];
  motorsAndEquipment?: string[];
  digitalResources?: string[];
  clinicalProtocols?: string[];
};

type PatientTestimonial = {
  slug: string;
  patientName: string;
  testimonial: string;
  audio?: string;
  caseSlug?: string;
};

type ClinicalCase = {
  slug: string;
  title: string;
  specialty: string;
  duration: string;
  image: string;
  gallery?: string[];
  beforeImage?: string;
  radiographImage?: string;
  tags: string[];
  patientSummary: string;
  diagnosis: string;
  dentalElements: string;
  materials: string;
  protocol: string;
  prognosis: string;
  videos?: string[];
};

const filters = [
  "Todos",
  "Reabilitação Oral",
  "Estética",
  "Endodontia",
  "Clínica Geral",
];
const CASES_PER_PAGE = 6;

export function DentalPortfolio({
  profile,
  cases,
  testimonials,
}: {
  profile: Profile;
  cases: ClinicalCase[];
  testimonials: PatientTestimonial[];
}) {
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [casePage, setCasePage] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const filteredCases = useMemo(
    () =>
      activeFilter === "Todos"
        ? cases
        : cases.filter((item) => item.specialty === activeFilter),
    [activeFilter, cases],
  );
  const casePageCount = Math.ceil(filteredCases.length / CASES_PER_PAGE);
  const visibleCases = filteredCases.slice(
    casePage * CASES_PER_PAGE,
    (casePage + 1) * CASES_PER_PAGE,
  );
  return (
    <main>
      <header className="site-header">
        <a
          className="brand"
          href="#inicio"
          aria-label={`${profile.name}, início`}
        >
          <span className="brand-monogram">
            M<span>.</span>
          </span>
          <span className="brand-copy">
            <strong>{profile.name}</strong>
            <small>{profile.cro}</small>
          </span>
        </a>
        <nav
          className={`desktop-nav ${mobileMenuOpen ? "is-open" : ""}`}
          aria-label="Navegação principal"
        >
          <a href="#inicio" onClick={() => setMobileMenuOpen(false)}>
            Início
          </a>
          <a href="#casos" onClick={() => setMobileMenuOpen(false)}>
            Casos Clínicos
          </a>
          {testimonials.length > 0 ? (
            <a href="#depoimentos" onClick={() => setMobileMenuOpen(false)}>
              Depoimentos
            </a>
          ) : null}
          <a href="#agenda" onClick={() => setMobileMenuOpen(false)}>
            Agenda
          </a>

          <a href="#atuacao-tecnica" onClick={() => setMobileMenuOpen(false)}>
            Atuação técnica
          </a>
          <a href="#formacao" onClick={() => setMobileMenuOpen(false)}>
            Formação & competências
          </a>
          {profile.locations?.length ? (
            <a href="#locais" onClick={() => setMobileMenuOpen(false)}>
              Locais de atendimento
            </a>
          ) : null}
          <a href="#contato" onClick={() => setMobileMenuOpen(false)}>
            Contato
          </a>
        </nav>
        <div className="header-actions">
          {profile.curriculum ? (
            <a className="curriculum-link" href={profile.curriculum} download>
              Baixar currículo <ArrowDownRight aria-hidden="true" />
            </a>
          ) : null}
          <a
            className="button button-dark header-booking"
            href={`https://wa.me/${profile.whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            Agendar consulta <ArrowUpRight aria-hidden="true" />
          </a>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <section className="hero section-wrap" id="inicio">
        <div className="hero-copy">
          <p className="eyebrow hero-context">
            {profile.role} · {profile.cro} · {profile.location}
          </p>
          <h1>{profile.headline}</h1>
          <p className="hero-intro">{profile.introduction}</p>
          <div className="hero-actions">
            <a
              className="button button-dark"
              href={`https://wa.me/${profile.whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              Agendar uma conversa <ArrowUpRight aria-hidden="true" />
            </a>
            <div className="hero-secondary-actions">
              <a className="text-link" href="#casos">
                Conheça meu trabalho <ArrowRight aria-hidden="true" />
              </a>
              <a className="text-link" href="#locais">
                Onde me encontrar <MapPinned aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="portrait-frame">
            <Image
              src={profile.portrait}
              alt={`Retrato profissional de ${profile.name}`}
              fill
              priority
              sizes="(max-width: 760px) 90vw, 42vw"
              className="portrait-image"
            />
          </div>
        </div>
        <a className="hero-scroll" href="#casos">
          <span>Desça para explorar</span>
          <ArrowDownRight aria-hidden="true" />
        </a>
      </section>

      <section className="cases-section section-wrap" id="casos">
        <div className="section-heading cases-heading">
          <div>
            <p className="eyebrow">Caderno clínico · 2024 — 2026</p>
            <h2>
              Casos com intenção.
              <br />
              <em>Resultados com sentido.</em>
            </h2>
          </div>
        </div>
        <div
          className="filter-row"
          role="group"
          aria-label="Filtrar casos por especialidade"
        >
          {filters.map((filter) => (
            <button
              className={`filter-button ${activeFilter === filter ? "active" : ""}`}
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => {
                setActiveFilter(filter);
                setCasePage(0);
              }}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="case-grid">
          {visibleCases.map((item) => (
            <article className="case-card" key={item.slug}>
              <Link
                className="case-image-button"
                href={`/casos/${item.slug}`}
                aria-label={`Ver detalhes do caso: ${item.title}`}
              >
                <div className="case-image-wrap">
                  <Image
                    src={item.image}
                    alt={`Imagem clínica ilustrativa: ${item.title}`}
                    fill
                    sizes="(max-width: 760px) 92vw, 42vw"
                    className="case-image"
                  />
                  <span className="image-caption">
                    REGISTRO CLÍNICO · CASO ILUSTRATIVO
                  </span>
                  <span className="case-open">
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </div>
              </Link>
              <div className="case-meta">
                <span>{item.specialty}</span>
                <span>{item.duration}</span>
              </div>
              <Link
                className="case-title-button"
                href={`/casos/${item.slug}`}
              >
                <h3>{item.title}</h3>
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <div className="case-tags">
                {item.tags.map((tag) => (
                  <Badge variant="outline" key={tag}>
                    {tag}
                  </Badge>
                ))}
              </div>
            </article>
          ))}
        </div>
        {casePageCount > 1 ? (
          <nav className="case-pagination" aria-label="Paginação dos casos clínicos">
            <span className="case-pagination-status" aria-live="polite">
              {casePage * CASES_PER_PAGE + 1}–{Math.min((casePage + 1) * CASES_PER_PAGE, filteredCases.length)} de {filteredCases.length} casos
            </span>
            <div className="case-pagination-controls" role="group" aria-label="Navegar pelos casos clínicos">
              <button
                type="button"
                aria-label="Página anterior de casos"
                disabled={casePage === 0}
                onClick={() => setCasePage((page) => page - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <span aria-live="polite">{casePage + 1} / {casePageCount}</span>
              <button
                type="button"
                aria-label="Próxima página de casos"
                disabled={casePage === casePageCount - 1}
                onClick={() => setCasePage((page) => page + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          </nav>
        ) : null}
      </section>

      <TestimonialsCarousel
        testimonials={testimonials}
        cases={cases.map(({ slug, title }) => ({ slug, title }))}
      />

      <section className="about-section agenda-inline-section" id="agenda">
        <header className="agenda-inline-intro">
          <p className="eyebrow">Agenda clínica</p>
          <h2 className="font-serif">Consulte os horários ocupados.</h2>
          <p>
            Selecione uma data para visualizar os horários reservados. Os
            detalhes dos pacientes não são exibidos.
          </p>
        </header>
        <div className="availability-wrap">
          <AvailabilityCalendar whatsapp={profile.whatsapp} />
          <p className="agenda-privacy-note">
            A agenda é atualizada automaticamente. A ausência de horários
            ocupados não confirma disponibilidade; consulte pelo WhatsApp.
          </p>
        </div>
      </section>

      <section className="technical-practice-section" id="atuacao-tecnica">
        <div className="technical-practice-inner section-wrap">
          <header className="technical-practice-intro">
            <div className="technical-practice-heading">
              <p className="eyebrow">Atuação técnica · Bastidores do cuidado</p>
              <h2>
                Precisão que começa
                <br />
                <em>antes do procedimento.</em>
              </h2>
            </div>
          </header>
          <div className="technical-practice-layout">
            <p className="technical-practice-summary">
              Materiais, equipamentos e protocolos escolhidos para orientar cada
              etapa com evidência, atenção e segurança.
            </p>
            <div className="technical-practice-cards">
              <TechnicalGroup
                title="Materiais clínicos"
                entries={profile.clinicalMaterials}
              />
              <TechnicalGroup
                title="Recursos digitais"
                entries={profile.digitalResources}
              />
              <TechnicalGroup
                title="Motores & equipamentos"
                entries={profile.motorsAndEquipment}
              />
              <TechnicalGroup
                title="Protocolos de trabalho"
                entries={profile.clinicalProtocols}
              />
            </div>
            <figure className="technical-practice-portrait">
              <Image
                src="/images/dental-surgeon-cutout.png"
                alt="Retrato profissional da Dra. Mayrla Milene."
                width={1280}
                height={2048}
                sizes="(max-width: 760px) 82vw, (max-width: 1100px) 32vw, 22vw"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="credentials-section section-wrap" id="formacao">
        <div className="section-heading credentials-heading">
          <div>
            <p className="eyebrow">Formação & atualização</p>
            <h2>Conhecimento que acompanha cada caso.</h2>
          </div>
        
        </div>
        <div className="credentials-layout">
          <aside className="credentials-aside">
            <div className="credentials-profile">
              <p className="credentials-overline">Perfil profissional</p>
              <p className="credentials-role">{profile.role}</p>
              <p className="credentials-cro">{profile.cro}</p>
            </div>
            {profile.curriculum ? (
              <a
                href={profile.curriculum}
                download
                className="credential-download"
              >
                <span>
                  <small>Documento profissional</small>
                  <strong>Baixar currículo clínico</strong>
                </span>
                <ArrowDownRight aria-hidden="true" />
              </a>
            ) : null}
          </aside>
          <div className="credentials-content">
            <CredentialGroup
              step="01"
              eyebrow="Base acadêmica"
              title="Graduação"
              entries={profile.education}
            />
            <CredentialGroup
              step="02"
              eyebrow="Aprofundamento"
              title="Pós-graduação & especializações"
              entries={profile.specializations}
            />
            <CredentialGroup
              step="03"
              eyebrow="Atualização prática"
              title="Cursos e imersões"
              entries={profile.immersionCourses}
            />
            <div className="competencies">
              <div>
                <p className="credentials-overline">Conhecimentos aplicados</p>
                <h3>Competências clínicas</h3>
              </div>
              <div className="competency-tags">
                {profile.competencies.map((skill) => (
                  <Badge variant="outline" key={skill}>
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {profile.locations?.length ? (
        <section className="locations-section section-wrap" id="locais">
          <div className="section-heading locations-heading">
            <div>
              <p className="eyebrow">Locais de atendimento</p>
              <h2>Onde nos encontramos.</h2>
            </div>
            
          </div>
          <div className="locations-grid">
            {profile.locations.map((location) => {
              const mapQuery = encodeURIComponent(
                `${location.name}, ${location.address}`,
              );
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
              const embedUrl = `https://maps.google.com/maps?q=${mapQuery}&output=embed`;
              const hours = location.hours
                .split(/\r?\n/)
                .map((hour) => hour.trim())
                .filter(Boolean);

              return (
                <article
                  className="location-card"
                  key={`${location.name}-${location.address}`}
                >
                  <div className="location-info">
                    <p className="location-kicker">Local de atendimento</p>
                    <h3>{location.name}</h3>
                    <div className="location-address">
                      <MapPin aria-hidden="true" />
                      <address>{location.address}</address>
                    </div>
                    {hours.length ? (
                      <div className="location-schedule">
                        <Clock3 aria-hidden="true" />
                        <div>
                          <h4>Horários</h4>
                          <ul>
                            {hours.map((hour) => (
                              <li key={hour}>{hour}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : null}
                    <a
                      className="location-directions"
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Abrir rota no Google Maps
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  </div>
                  <iframe
                    className="location-map"
                    src={embedUrl}
                    title={`Mapa interativo: ${location.name}`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="contact-section" id="contato">
        <div className="contact-inner section-wrap">
          <p className="eyebrow">Um próximo passo, sem pressa</p>
          <h2>
            Vamos conversar
            <br />
            sobre o seu <em>sorriso?</em>
          </h2>
          <a
            className="button button-light"
            href={`https://wa.me/${profile.whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            Fale pelo WhatsApp <ArrowUpRight aria-hidden="true" />
          </a>
          <p className="contact-note">
            Para pacientes e profissionais que buscam uma parceria clínica.
          </p>
        </div>
      </section>

      <footer className="site-footer section-wrap">
        <div className="footer-brand">
          <span className="brand-monogram">
            M<span>.</span>
          </span>
          <div>
            <strong>{profile.name}</strong>
            <small>
              {profile.role} · {profile.cro}
            </small>
          </div>
        </div>
        <div className="footer-links">
          <a
            href={`https://wa.me/${profile.whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp <ArrowUpRight aria-hidden="true" />
          </a>
          <a href={profile.instagram} target="_blank" rel="noreferrer">
            Instagram <Camera aria-hidden="true" />
          </a>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {profile.name}. Todos os direitos
            reservados.
          </span>
          {profile.curriculum ? (
            <a href={profile.curriculum} download>
              Baixar currículo clínico <ArrowUpRight aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </footer>

    </main>
  );
}

function CredentialGroup({
  step,
  eyebrow,
  title,
  entries,
}: {
  step: string;
  eyebrow: string;
  title: string;
  entries: string[];
}) {
  if (!entries.length) return null;

  return (
    <article className="credential-group">
      <div className="credential-group-heading">
        <span className="credential-step" aria-hidden="true">
          {step}
        </span>
        <div>
          <p className="credentials-overline">{eyebrow}</p>
          <h3>{title}</h3>
        </div>
      </div>
      <ul>
        {entries.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
    </article>
  );
}

function TechnicalGroup({
  title,
  entries = [],
}: {
  title: string;
  entries?: string[];
}) {
  if (!entries.length) return null;
  return (
    <article className="technical-practice-card">
      <h3>{title}</h3>
      <ul>
        {entries.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
    </article>
  );
}
