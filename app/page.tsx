import { notFound } from 'next/navigation'
import { DentalPortfolio } from '@/components/dental-portfolio'
import { cms } from '@/lib/cms'

export default async function Page() {
  const profile = await cms.getEntry('profile', 'marina-almeida')
  if (!profile) notFound()

  const [cases, testimonials] = await Promise.all([
    cms.getEntries('cases'),
    cms.getEntries('testimonials'),
  ])
  return (
    <DentalPortfolio
      profile={profile.data}
      cases={cases.map(({ slug, data }) => ({ slug, ...data }))}
      testimonials={testimonials.map(({ slug, data }) => ({ slug, ...data }))}
    />
  )
}
