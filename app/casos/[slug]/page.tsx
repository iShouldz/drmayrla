import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Content } from "v0-cms/react";
import { ClinicalCasePage } from "@/components/clinical-case-page";
import { cms } from "@/lib/cms";

type CaseRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const cases = await cms.getEntries("cases");
  return cases.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CaseRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const clinicalCase = await cms.getEntry("cases", slug);
  if (!clinicalCase) return {};

  return {
    title: `${clinicalCase.data.title} | Dra. Mayrla Milene`,
    description: clinicalCase.data.patientSummary || `Caso clínico de ${clinicalCase.data.specialty}.`,
  };
}

export default async function CaseRoute({ params }: CaseRouteProps) {
  const { slug } = await params;
  const clinicalCase = await cms.getEntry("cases", slug);
  if (!clinicalCase) notFound();

  return (
    <ClinicalCasePage
      item={{ slug: clinicalCase.slug, ...clinicalCase.data }}
      bodyContent={
        clinicalCase.body?.trim() ? (
          <Content markdown={clinicalCase.body} className="case-content" />
        ) : null
      }
    />
  );
}
