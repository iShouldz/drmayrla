"use client";

import { useEffect, useState } from "react";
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

const DESKTOP_PAGE_SIZE = 3;
const MOBILE_PAGE_SIZE = 1;

export function TestimonialsCarousel({
  testimonials,
  cases,
}: {
  testimonials: Testimonial[];
  cases: ClinicalCaseLink[];
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DESKTOP_PAGE_SIZE);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 760px)");
    const updatePageSize = () => {
      setPageSize(mobileQuery.matches ? MOBILE_PAGE_SIZE : DESKTOP_PAGE_SIZE);
      setPageIndex(0);
    };

    updatePageSize();
    mobileQuery.addEventListener("change", updatePageSize);
    return () => mobileQuery.removeEventListener("change", updatePageSize);
  }, []);

  if (!testimonials.length) return null;

  const pageCount = Math.ceil(testimonials.length / pageSize);
  const visibleTestimonials = testimonials.slice(
    pageIndex * pageSize,
    (pageIndex + 1) * pageSize,
  );

  return (
    <section className="testimonials-section" id="depoimentos" aria-labelledby="testimonials-title">
      <div className="testimonials-inner section-wrap">
        <div className="testimonials-heading">
          <div>
            <p className="eyebrow">Relatos de pacientes</p>
            <h2 id="testimonials-title">Cuidado que se <em>ouve e se sente.</em></h2>
          </div>
          {pageCount > 1 ? (
            <div className="testimonials-controls" role="group" aria-label="Navegar pelas páginas de depoimentos">
              <button
                type="button"
                aria-label="Página anterior de depoimentos"
                disabled={pageIndex === 0}
                onClick={() => setPageIndex((currentPage) => currentPage - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <span aria-live="polite">{pageIndex + 1} / {pageCount}</span>
              <button
                type="button"
                aria-label="Próxima página de depoimentos"
                disabled={pageIndex === pageCount - 1}
                onClick={() => setPageIndex((currentPage) => currentPage + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        <div className="testimonials-grid" aria-live="polite">
          {visibleTestimonials.map((testimonial) => {
            const caseSlug = testimonial.caseSlug
              ?.split("/")
              .pop()
              ?.replace(/\.md$/, "");
            const linkedCase = cases.find((item) => item.slug === caseSlug);

            return (
              <article className="testimonial-card" key={testimonial.slug}>
                <div className="testimonial-copy">
                  <Quote className="testimonial-quote-icon" aria-hidden="true" />
                  <blockquote>{testimonial.testimonial}</blockquote>
                  <p className="testimonial-author">{testimonial.patientName}</p>
                  {linkedCase ? (
                    <a className="testimonial-case-link" href={`/casos/${linkedCase.slug}`}>
                      Conheça o caso relacionado: {linkedCase.title} <ArrowUpRight aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
                {testimonial.audio ? (
                  <div className="testimonial-audio-panel">
                    <span className="eyebrow">Relato do paciente</span>
                    <audio controls preload="none" src={testimonial.audio}>
                      Seu navegador não oferece suporte à reprodução de áudio.
                    </audio>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
