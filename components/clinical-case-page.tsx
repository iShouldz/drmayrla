"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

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

export function ClinicalCasePage({
  item,
  bodyContent,
}: {
  item: ClinicalCase;
  bodyContent: ReactNode;
}) {
  const images = item.gallery?.length
    ? item.gallery
    : [item.beforeImage || item.image, item.radiographImage || item.image, item.image];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const activeImage = images[activeImageIndex] || item.image;
  const videoEmbeds = (item.videos ?? [])
    .map(getYouTubeEmbedUrl)
    .filter((url): url is string => Boolean(url));

  const changeImage = (direction: number) => {
    setActiveImageIndex((current) => (current + direction + images.length) % images.length);
  };

  return (
    <>
      <main className="clinical-case-page">
        <header className="case-page-header">
          <Link className="case-back-link" href="/#casos">
            <ArrowLeft aria-hidden="true" />
            <span>Voltar aos casos</span>
          </Link>
          <Link className="case-home-link" href="/#inicio" aria-label="Voltar ao início">
            <span className="brand-monogram" aria-hidden="true">
              M<span>.</span>
            </span>
            <span>Mayrla Milene</span>
          </Link>
        </header>

        <article className="clinical-case-main">
          <header className="clinical-case-heading">
            <p className="eyebrow">{item.specialty} · {item.duration}</p>
            <h1>{item.title}</h1>
            {item.patientSummary ? (
              <p className="clinical-case-summary">{item.patientSummary}</p>
            ) : null}
          </header>

          <div className="clinical-case-hero">
            <section className="clinical-case-gallery" aria-label="Galeria de imagens do caso">
              <button
                className="case-detail-image"
                type="button"
                onClick={() => setImageViewerOpen(true)}
                aria-label={`Abrir imagem ${activeImageIndex + 1} em tela cheia`}
              >
                <Image
                  src={activeImage}
                  alt={`Imagem ${activeImageIndex + 1} de ${images.length}: ${item.title}`}
                  fill
                  priority
                  sizes="(max-width: 760px) 100vw, 65vw"
                  className="case-image"
                />
                <span className="case-image-expand" aria-hidden="true">
                  <Maximize2 />
                  <span>Ampliar imagem</span>
                </span>
                {images.length > 1 ? (
                  <span className="case-image-count" aria-hidden="true">
                    {String(activeImageIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
                  </span>
                ) : null}
              </button>
              {images.length > 1 ? (
                <div className="case-gallery-controls" role="group" aria-label="Escolher imagem do caso">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      className={activeImageIndex === index ? "selected" : ""}
                      aria-pressed={activeImageIndex === index}
                      aria-label={`Mostrar imagem ${index + 1}`}
                      onClick={() => setActiveImageIndex(index)}
                    >
                      <span className="case-gallery-thumbnail">
                        <Image src={image} alt="" fill sizes="120px" />
                      </span>
                      <span>Imagem {String(index + 1).padStart(2, "0")}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </section>

            <aside className="clinical-case-facts" aria-label="Informações do caso">
              <p className="eyebrow">Visão geral</p>
              <dl>
                <div>
                  <dt>Área clínica</dt>
                  <dd>{item.specialty}</dd>
                </div>
                <div>
                  <dt>Duração</dt>
                  <dd>{item.duration}</dd>
                </div>
              </dl>
              <div className="case-tags">
                {item.tags.map((tag) => (
                  <Badge variant="outline" key={tag}>{tag}</Badge>
                ))}
              </div>
              <p className="clinical-case-disclaimer">
                Estudo clínico demonstrativo. Cada plano deve ser individualizado após avaliação profissional.
              </p>
            </aside>
          </div>

          <section className="clinical-case-story" aria-labelledby="case-story-title">
            <p className="eyebrow">Relato clínico</p>
            <h2 id="case-story-title">O caso, etapa por etapa.</h2>
            {bodyContent || (
              <p className="patient-summary">{item.patientSummary || "Relato clínico em atualização."}</p>
            )}
          </section>

          <section className="clinical-case-technique" aria-labelledby="case-technique-title">
            <header>
              <p className="eyebrow">Para equipes clínicas</p>
              <h2 id="case-technique-title">Ficha técnica</h2>
            </header>
            <div className="clinical-technical-grid">
              <TechnicalField label="Diagnóstico" value={item.diagnosis} />
              <TechnicalField label="Elementos dentais" value={item.dentalElements} />
              <TechnicalField label="Materiais e sistemas" value={item.materials} />
              <TechnicalField label="Protocolo executado" value={item.protocol} />
              <TechnicalField label="Prognóstico" value={item.prognosis} />
            </div>
          </section>

          {item.videos?.length ? (
            <section className="clinical-case-videos" aria-labelledby="case-videos-title">
              <header>
                <p className="eyebrow">Registro visual</p>
                <h2 id="case-videos-title">Vídeos do procedimento</h2>
              </header>
              {videoEmbeds.length ? (
                <ProcedureVideos sources={videoEmbeds} />
              ) : (
                <p className="procedure-videos-empty">
                  Os links cadastrados não são endereços válidos do YouTube.
                </p>
              )}
            </section>
          ) : null}
        </article>
      </main>

      <Dialog open={imageViewerOpen} onOpenChange={setImageViewerOpen}>
        <DialogContent className="case-image-viewer" showCloseButton={false}>
          <DialogTitle className="sr-only">Imagem do caso: {item.title}</DialogTitle>
          <div className="case-viewer-stage">
            <Image
              src={activeImage}
              alt={`Imagem ampliada ${activeImageIndex + 1} de ${images.length}: ${item.title}`}
              fill
              sizes="100vw"
              className="case-viewer-image"
            />
          </div>
          <button
            type="button"
            className="case-viewer-close"
            onClick={() => setImageViewerOpen(false)}
            aria-label="Fechar imagem ampliada"
          >
            <X aria-hidden="true" />
          </button>
          {images.length > 1 ? (
            <div className="case-viewer-controls" role="group" aria-label="Navegar pelas imagens">
              <button type="button" onClick={() => changeImage(-1)} aria-label="Imagem anterior">
                <ArrowLeft aria-hidden="true" />
              </button>
              <span>{String(activeImageIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
              <button type="button" onClick={() => changeImage(1)} aria-label="Próxima imagem">
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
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
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      if (path[0] === "watch") videoId = url.searchParams.get("v");
      else if (["embed", "shorts", "live"].includes(path[0] ?? "")) videoId = path[1] ?? null;
    }

    if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

function TechnicalField({ label, value }: { label: string; value: string }) {
  return (
    <article className="technical-field">
      <h3>{label}</h3>
      <p>{value}</p>
    </article>
  );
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
