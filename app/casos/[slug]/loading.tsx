import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function LoadingClinicalCase() {
  return (
    <main className="clinical-case-page case-route-loading" aria-busy="true">
      <header className="case-page-header">
        <Link className="case-back-link" href="/#casos">
          <ArrowLeft aria-hidden="true" />
          <span>Voltar aos casos</span>
        </Link>
      </header>
      <section className="case-loading-content" role="status" aria-live="polite">
        <span className="sr-only">Carregando detalhes do caso clínico</span>
        <div className="case-loading-copy" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="case-loading-layout" aria-hidden="true">
          <div className="case-loading-gallery" />
          <div className="case-loading-facts">
            <span />
            <span />
            <span />
          </div>
        </div>
      </section>
    </main>
  );
}
