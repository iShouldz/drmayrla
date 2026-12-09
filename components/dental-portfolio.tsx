"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Clock3,
  MapPin,
  MapPinned,
  Maximize2,
  Menu,
  Minimize2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AvailabilityCalendar } from "@/components/availability-calendar";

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
  bodyContent?: ReactNode;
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

export function DentalPortfolio({
  profile,
  cases,
}: {
  profile: Profile;
  cases: ClinicalCase[];
}) {
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [selectedCase, setSelectedCase] = useState<ClinicalCase | null>(null);
  const [caseView, setCaseView] = useState(0);
  const [isImageFullscreen, setIsImageFullscreen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mainImageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsImageFullscreen(document.fullscreenElement === mainImageRef.current);
    };

    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);

  const toggleImageFullscreen = async () => {
    const imageFrame = mainImageRef.current;
    if (!imageFrame) return;

    if (document.fullscreenElement === imageFrame) {
      await document.exitFullscreen();
      return;
    }

    try {
      await imageFrame.requestFullscreen();
    } catch {
      setIsImageFullscreen(false);
    }
  };

  const visibleCases = useMemo(
    () =>
      activeFilter === "Todos"
        ? cases
        : cases.filter((item) => item.specialty === activeFilter),
    [activeFilter, cases],
  );

  const openCase = (item: ClinicalCase) => {
    setSelectedCase(item);
    setCaseView(0);
    setIsImageFullscreen(false);
  };

  const caseImages = selectedCase
    ? selectedCase.gallery?.length
      ? selectedCase.gallery
      : [
          selectedCase.beforeImage || selectedCase.image,
          selectedCase.radiographImage || selectedCase.image,
          selectedCase.image,
        ]
    : [];
  const imageForView = caseImages[caseView] || "";
  const hasCaseVideos = Boolean(
    selectedCase?.videos?.some((video) => video.trim()),
  );
  const caseVideoEmbeds = (selectedCase?.videos ?? [])
    .map(getYouTubeEmbedUrl)
    .filter((embedUrl): embedUrl is string => Boolean(embedUrl));

  const changeCaseImage = (direction: number) => {
    setCaseView(
      (current) =>
        (current + direction + caseImages.length) % caseImages.length,
    );
  };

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
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="case-grid">
          {visibleCases.map((item) => (
            <article className="case-card" key={item.slug}>
              <button
                className="case-image-button"
                type="button"
                onClick={() => openCase(item)}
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
              </button>
              <div className="case-meta">
                <span>{item.specialty}</span>
                <span>{item.duration}</span>
              </div>
              <button
                className="case-title-button"
                onClick={() => openCase(item)}
                type="button"
              >
                <h3>{item.title}</h3>
                <ArrowUpRight aria-hidden="true" />
              </button>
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
      </section>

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
          <p className="credentials-intro">
            Da graduação às imersões práticas, uma trajetória dedicada à
            odontologia e ao cuidado em endodontia.
          </p>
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
            <p className="locations-intro">
              Endereços, horários e rotas para você encontrar o local mais
              conveniente.
            </p>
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

      <Dialog
        open={!!selectedCase}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedCase(null);
            setIsImageFullscreen(false);
          }
        }}
      >
        <DialogContent className="case-dialog">
          {selectedCase && (
            <>
              <DialogHeader className="dialog-heading">
                <p className="eyebrow">
                  {selectedCase.specialty} · {selectedCase.duration}
                </p>
                <DialogTitle>{selectedCase.title}</DialogTitle>
                <DialogDescription>
                  Estudo clínico demonstrativo · conteúdo sujeito a revisão
                  profissional
                </DialogDescription>
              </DialogHeader>
              <div className="dialog-layout">
                <div className="dialog-gallery">
                  <div className="dialog-main-image" ref={mainImageRef}>
                    <Image
                      src={imageForView}
                      alt={`Imagem ${caseView + 1} de ${caseImages.length}: ${selectedCase.title}`}
                      fill
                      sizes={
                        isImageFullscreen
                          ? "100vw"
                          : "(max-width: 760px) 90vw, 42vw"
                      }
                      className="case-image"
                    />
                    <button
                      type="button"
                      className="image-fullscreen-toggle"
                      onClick={toggleImageFullscreen}
                      aria-label={
                        isImageFullscreen
                          ? "Sair da tela cheia"
                          : "Expandir imagem em tela cheia"
                      }
                    >
                      {isImageFullscreen ? (
                        <Minimize2 aria-hidden="true" />
                      ) : (
                        <Maximize2 aria-hidden="true" />
                      )}
                      <span>
                        {isImageFullscreen
                          ? "Sair da tela cheia"
                          : "Tela cheia"}
                      </span>
                    </button>
                    <div className="carousel-controls">
                      <button
                        type="button"
                        onClick={() => changeCaseImage(-1)}
                        aria-label="Imagem anterior"
                      >
                        <ArrowLeft aria-hidden="true" />
                      </button>
                      <span>
                        {String(caseView + 1).padStart(2, "0")} /{" "}
                        {String(caseImages.length).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeCaseImage(1)}
                        aria-label="Próxima imagem"
                      >
                        <ArrowRight aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div
                    className="gallery-controls"
                    role="group"
                    aria-label="Escolher imagem do caso"
                  >
                    {caseImages.map((image, index) => (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        className={caseView === index ? "selected" : ""}
                        aria-pressed={caseView === index}
                        aria-label={`Mostrar imagem ${index + 1}`}
                        onClick={() => setCaseView(index)}
                      >
                        <span className="gallery-thumbnail">
                          <Image src={image} alt="" fill sizes="96px" />
                        </span>
                        <span className="gallery-label">
                          {String(index + 1).padStart(2, "0")} · Imagem{" "}
                          {index + 1}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="dialog-details">
                  <Tabs defaultValue="resumo">
                    <TabsList className="case-tabs">
                      <TabsTrigger value="resumo">Resumo do caso</TabsTrigger>
                      <TabsTrigger value="tecnica">Ficha técnica</TabsTrigger>
                      {hasCaseVideos && (
                        <TabsTrigger value="videos">Vídeos</TabsTrigger>
                      )}
                    </TabsList>
                    <TabsContent value="resumo" className="tab-panel">
                      <div className="case-content-block">
                        <p className="eyebrow">
                          {selectedCase.bodyContent
                            ? "Relato do caso"
                            : "Resumo do caso"}
                        </p>
                        {selectedCase.bodyContent || (
                          <p className="patient-summary">
                            {selectedCase.patientSummary}
                          </p>
                        )}
                      </div>
                      <div className="case-facts">
                        <span>Duração estimada</span>
                        <strong>{selectedCase.duration}</strong>
                        <span>Área clínica</span>
                        <strong>{selectedCase.specialty}</strong>
                      </div>
                      <div className="case-tags">
                        {selectedCase.tags.map((tag) => (
                          <Badge variant="outline" key={tag}>
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </TabsContent>
                    <TabsContent value="tecnica" className="tab-panel">
                      <p className="eyebrow">Para equipes clínicas</p>
                      <TechnicalField
                        label="Diagnóstico"
                        value={selectedCase.diagnosis}
                      />
                      <TechnicalField
                        label="Elementos dentais"
                        value={selectedCase.dentalElements}
                      />
                      <TechnicalField
                        label="Materiais / sistemas"
                        value={selectedCase.materials}
                      />
                      <TechnicalField
                        label="Protocolo executado"
                        value={selectedCase.protocol}
                      />
                      <TechnicalField
                        label="Prognóstico"
                        value={selectedCase.prognosis}
                      />
                    </TabsContent>
                    {hasCaseVideos && (
                      <TabsContent value="videos" className="tab-panel">
                        <p className="eyebrow">Vídeos do procedimento</p>
                        {caseVideoEmbeds.length > 0 ? (
                          <ProcedureVideos sources={caseVideoEmbeds} />
                        ) : (
                          <p className="procedure-videos-empty">
                            Os links cadastrados não são endereços válidos do
                            YouTube.
                          </p>
                        )}
                      </TabsContent>
                    )}
                  </Tabs>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

function getYouTubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;

    const host = url.hostname.toLowerCase();
    const path = url.pathname.split("/").filter(Boolean);
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = path[0] ?? null;
    } else if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtube-nocookie.com",
        "www.youtube-nocookie.com",
      ].includes(host)
    ) {
      if (path[0] === "watch") {
        videoId = url.searchParams.get("v");
      } else if (["embed", "shorts", "live"].includes(path[0] ?? "")) {
        videoId = path[1] ?? null;
      }
    }

    if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

function ProcedureVideos({ sources }: { sources: string[] }) {
  return (
    <div className="procedure-videos">
      {sources.map((source, index) => (
        <figure className="procedure-video" key={`${source}-${index}`}>
          <div className="procedure-video-frame">
            <iframe
              src={source}
              title={`Vídeo do procedimento ${index + 1}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <figcaption>Vídeo {String(index + 1).padStart(2, "0")}</figcaption>
        </figure>
      ))}
    </div>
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

function TechnicalField({ label, value }: { label: string; value: string }) {
  return (
    <div className="technical-field">
      <span>{label}</span>
      <p>{value}</p>
    </div>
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
