import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { localizedAlternates, OG_LOCALE } from '../../../../_i18n/seo'
import { hasLocale, locales } from '../../../../_i18n/dictionaries'
import { SITE_URL } from '../../../../_data/site'
import OasisSpacerLoader from '../../../../_components/OasisSpacerLoader'

export function generateStaticParams() {
  return locales.map(lang => ({ lang }))
}

const META = {
  pl: { title: 'Wirtualny spacer po Oasis | Harmony Life', description: 'Przejdź się po całym osiedlu Oasis w 3D: lot nad terenem, wybór willi, spacer pieszo i zmiana pory dnia.' },
  en: { title: 'Oasis virtual walkthrough | Harmony Life', description: 'Explore the whole Oasis estate in 3D: aerial view, villa selection, on-foot walk and time of day.' },
  de: { title: 'Virtueller Rundgang Oasis | Harmony Life', description: 'Erkunden Sie die gesamte Anlage Oasis in 3D: Luftansicht, Villenauswahl, Rundgang zu Fuß und Tageszeit.' },
} as const

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const m = META[lang]
  return {
    title: m.title,
    description: m.description,
    alternates: localizedAlternates(lang, '/projects/harmony-life-oasis/spacer'),
    openGraph: { type: 'website', url: `${SITE_URL}/${lang}/projects/harmony-life-oasis/spacer`, siteName: 'Harmony Life', locale: OG_LOCALE[lang], title: m.title, description: m.description },
  }
}

export default async function OasisSpacerPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return <OasisSpacerLoader lang={lang} />
}
