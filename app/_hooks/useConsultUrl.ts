'use client'

import { useDict } from '../_components/LangProvider'
import { whatsappUrl } from '../_data/site'

// Link „Umów konsultację”: rozmowa z Robertem na WhatsApp, pierwsza wiadomość w języku strony.
export function useConsultUrl() {
  return whatsappUrl(useDict().whatsapp.msgConsult)
}
