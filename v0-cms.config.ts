import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

const practiceLocationSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  hours: fields.textarea(),
})

const testimonialSchema = z.object({
  patientName: z.string().min(1),
  testimonial: z.string().min(1),
  audio: z.string().optional(),
  caseSlug: fields.reference('cases').optional(),
})

const clinicalCaseSchema = z.object({
  title: z.string().min(1),
  specialty: z.enum(['Reabilitação Oral', 'Estética', 'Endodontia', 'Clínica Geral']),
  duration: z.string(),
  image: fields.image(),
  gallery: z.array(fields.image()).optional(),
  videos: z.array(z.string()).optional(),
  beforeImage: fields.image().optional(),
  radiographImage: fields.image().optional(),
  tags: z.array(z.string()),
  patientSummary: fields.markdown(),
  diagnosis: z.string(),
  dentalElements: z.string(),
  materials: z.string(),
  protocol: z.string(),
  prognosis: z.string(),
  featured: z.boolean().optional(),
})

export default defineConfig({
  collections: {
    cases: defineCollection({
      label: 'Casos clínicos',
      schema: clinicalCaseSchema,
    }),
    testimonials: defineCollection({
      label: 'Depoimentos de pacientes',
      body: false,
      titleField: 'patientName',
      schema: testimonialSchema,
    }),
    profile: defineCollection({
      label: 'Perfil profissional',
      body: false,
      titleField: 'name',
      schema: z.object({
        name: z.string(),
        cro: z.string(),
        role: z.string(),
        headline: z.string(),
        introduction: fields.markdown(),
        portrait: fields.image(),
        curriculum: z.string().optional(),
        whatsapp: z.string(),
        email: fields.email(),
        linkedin: fields.url(),
        instagram: fields.url(),
        location: z.string(),
        locations: z.array(practiceLocationSchema).optional(),
        education: z.array(z.string()),
        specializations: z.array(z.string()),
        practiceAreas: z.array(z.string()).optional(),
        immersionCourses: z.array(z.string()),
        competencies: z.array(z.string()),
        clinicalMaterials: z.array(z.string()).optional(),
        motorsAndEquipment: z.array(z.string()).optional(),
        digitalResources: z.array(z.string()).optional(),
        clinicalProtocols: z.array(z.string()).optional(),
      }),
    }),
  },
})
