'use client'

import { useDict } from './LangProvider'
import { WhatsAppButton } from './WhatsAppContact'

// Two CTAs under each villa type: download the offer PDF, and a direct
// WhatsApp chat with the specific villa name in the first message.
export default function VillaQuickContact({
  villaName,
  offerUrl,
  downloadOffer,
}: {
  villaName: string
  offerUrl: string
  downloadOffer: string
}) {
  const message = useDict().whatsapp.msgVilla.replace('{villa}', villaName)

  return (
    <div className="flex flex-col sm:flex-row gap-3 mt-5">
      <a
        href={offerUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 bg-btn text-btn-text px-6 py-3 text-sm font-medium tracking-wider hover:bg-btn-hover transition-colors cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {downloadOffer}
      </a>
      <WhatsAppButton message={message} variant="outline" />
    </div>
  )
}
