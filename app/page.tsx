import { notFound } from 'next/navigation'
import { DentalPortfolio } from '@/components/dental-portfolio'
import { cms } from '@/lib/cms'

export default async function Page() {
  const profile = await cms.getEntry('profile', 'marina-almeida')
  if (!profile) notFound()

  const cases = await cms.getEntries('cases')
  return <DentalPortfolio profile={profile.data} cases={cases.map(({ slug, data }) => ({ slug, ...data }))} />
}
