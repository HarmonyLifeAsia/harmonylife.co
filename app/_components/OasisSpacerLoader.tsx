'use client'

import dynamic from 'next/dynamic'

const OasisSpacer = dynamic(() => import('./OasisSpacer'), { ssr: false })

export default function OasisSpacerLoader({ lang }: { lang: 'pl' | 'en' | 'de' }) {
  return <OasisSpacer lang={lang} />
}
