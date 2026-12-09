'use client'

import { useDict } from './LangProvider'
import { whatsappUrl } from '../_data/site'

// Zastępuje formularze kontaktowe: jedno kliknięcie otwiera rozmowę z Robertem
// na WhatsApp z gotową pierwszą wiadomością (bez maila po drodze).

const VARIANTS = {
  solid:
    'inline-flex w-full items-center justify-center gap-2 bg-btn text-btn-text text-sm font-medium tracking-wider uppercase px-8 py-4 rounded-md hover:bg-btn-hover transition-colors duration-300 cursor-pointer',
  outline:
    'inline-flex items-center justify-center gap-2 border border-gold/40 text-ink hover:border-gold hover:text-gold px-6 py-3 text-sm tracking-wider transition-colors cursor-pointer',
}

export function WhatsAppButton({ message, variant = 'solid' }: { message: string; variant?: keyof typeof VARIANTS }) {
  const t = useDict().whatsapp
  return (
    <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className={VARIANTS[variant]}>
      {t.button}
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.03c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 01-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29z" /></svg>
    </a>
  )
}

// `project` (nazwa projektu) albo `topic` wybierają treść pierwszej wiadomości.
export default function WhatsAppContact({ project, topic }: { project?: string; topic?: 'partner' | 'membership' }) {
  const t = useDict().whatsapp
  const message = project
    ? t.msgProject.replace('{project}', project)
    : topic === 'partner'
      ? t.msgPartner
      : topic === 'membership'
        ? t.msgMembership
        : t.msgGeneral
  return (
    <div>
      <p className="text-ink/75 text-sm leading-relaxed mb-5">{t.note}</p>
      <WhatsAppButton message={message} />
    </div>
  )
}
