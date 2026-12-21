"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Quote } from "lucide-react";

type Testimonial = {
  slug: string;
  patientName: string;
  testimonial: string;
  audio?: string;
  caseSlug?: string;
};

type ClinicalCaseLink = {
  slug: string;
  title: string;
};

export function TestimonialsCarousel({
  testimonials,
  cases,
}: {
  testimonials: Testimonial[];
  cases: ClinicalCaseLink[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous">("next");

  if (!testimonials.length) return null;

  const activeTestimonial = testimonials[activeIndex];
  const caseSlug = activeTestimonial.caseSlug?.split("/").pop()?.replace(/\.md$/, "");
  const linkedCase = cases.find((item) => item.slug === caseSlug);

  function moveCarousel(nextIndex: number, nextDirection: "next" | "previous") {
    setDirection(nextDirection);
    setActiveIndex((nextIndex + testimonials.length) % testimonials.length);
  }

  return (
    <section className="testimonials-section section-wrap" id="depoimentos" aria-labelledby="testimonials-title">
      <div className="testimonials-heading">
        <div>
          <p className="eyebrow">Relatos de pacientes</p>
          <h2 id="testimonials-title">Cuidado que se <em>ouve e se sente.</em></h2>
        </div>
        {testimonials.length > 1 ? (
          <div className="testimonials-controls" role="group" aria-label="Navegar pelos depoimentos">
            <button type="button" aria-label="Depoimento anterior" onClick={() => moveCarousel(activeIndex - 1, "previous")}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <span aria-live="polite">{String(activeIndex + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}</span>
            <button type="button" aria-label="Próximo depoimento" onClick={() => moveCarousel(activeIndex + 1, "next")}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      <article className={`testimonial-slide slide-${direction}`} key={activeTestimonial.slug}>
        <div className="testimonial-copy">
          <Quote className="testimonial-quote-icon" aria-hidden="true" />
          <blockquote>{activeTestimonial.testimonial}</blockquote>
          <p className="testimonial-author">{activeTestimonial.patientName}</p>
          {linkedCase ? (
            <a className="testimonial-case-link" href={`/casos/${linkedCase.slug}`}>
              Conheça o caso relacionado: {linkedCase.title} <ArrowUpRight aria-hidden="true" />
            </a>
          ) : null}
        </div>
        <div className="testimonial-audio-panel">
          <span className="eyebrow">Voz do paciente</span>
          {activeTestimonial.audio ? (
            <audio controls preload="none" src={activeTestimonial.audio}>
              Seu navegador não oferece suporte à reprodução de áudio.
            </audio>
          ) : (
            <p>Este depoimento está disponível em texto.</p>
          )}
        </div>
      </article>
    </section>
  );
}
