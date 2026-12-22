// Główna oferta Oasis (decyzja Roberta 22.12.2026): 10 willi 1-sypialnianych Typu A
// z meblami w systemie 50/50. Założenia: docs/superpowers/specs/2026-12-22-oasis-etap2-oferta-50-50-design.md.
// Numery, cena i oprocentowanie: tylko tutaj (folder PDF w public/prezentacje trzeba
// wtedy wygenerować od nowa; promoNote w projects.ts i słownikach ma kwoty wpisane literalnie).

export const OASIS_INSTALLMENT = {
  villas: [33, 34, 35, 36, 37, 39, 40, 41, 42, 45],
  priceTHB: 6_200_000,
  signingPercent: 30,
  foundationsPercent: 20,
  annualRate: 0.07,
  quarters: 12,
  folder: '/prezentacje/harmony-life-oasis-50-50.pdf',
}

// Rata równa liczona kwartalnie od pozostałej kwoty; ostatnia rata domyka saldo.
export function installmentSchedule() {
  const { priceTHB, signingPercent, foundationsPercent, annualRate, quarters } = OASIS_INSTALLMENT
  const deferred = (priceTHB * (100 - signingPercent - foundationsPercent)) / 100
  const r = annualRate / 4
  const payment = Math.round((deferred * r) / (1 - (1 + r) ** -quarters))
  let balance = deferred
  const rows = Array.from({ length: quarters }, (_, i) => {
    const interest = Math.round(balance * r)
    const principal = i === quarters - 1 ? balance : payment - interest
    balance -= principal
    return { no: i + 1, principal, interest, payment: principal + interest, balance }
  })
  const totalInterest = rows.reduce((sum, row) => sum + row.interest, 0)
  return { deferred, payment, rows, totalInterest, total: priceTHB + totalInterest }
}

export type OasisInstallmentLocale = 'pl' | 'en' | 'de'

export const OASIS_INSTALLMENT_COPY = {
  pl: {
    banner: { tag: 'Nowa oferta · Oasis', title: 'Połowa teraz, połowa w ratach.', text: 'Willa pod klucz na Koh Samui za 6,2 mln THB. Tylko 10 willi w systemie 50/50.', cta: 'Zobacz ofertę' },
    eyebrow: 'Główna oferta · etap II',
    title: '10 willi w systemie 50/50',
    lead: 'Willa 1 sypialnia (Typ A) z wykończeniem pod klucz. Połowę płacisz w trakcie budowy, drugą połowę w 12 ratach kwartalnych, kiedy obiekt już działa.',
    priceLabel: 'Cena willi pod klucz',
    paymentLabel: 'Rata kwartalna',
    rateLabel: 'Oprocentowanie',
    rate: '7% rocznie',
    stepsTitle: 'Jak płacisz',
    steps: [
      { title: 'Po podpisaniu umowy', text: 'Pierwsza transza.' },
      { title: 'Fundamenty, basen i filary gotowe', text: 'Druga transza.' },
      { title: 'Po uruchomieniu obiektu', text: '12 rat co kwartał przez 3 lata, z odsetkami od pozostałej kwoty.' },
    ],
    villasTitle: 'Wille w tej ofercie',
    villasNote: 'Stan na 22.12.2026. Aktualną dostępność pokazuje panel ofertowy.',
    scheduleTitle: 'Harmonogram rat dla jednej willi (THB)',
    no: 'Rata',
    principal: 'Kapitał',
    interest: 'Odsetki',
    payment: 'Do zapłaty',
    balance: 'Zostaje',
    totalLabel: 'Razem za willę',
    interestIncluded: 'w tym odsetki',
    includedTitle: 'Co dostajesz',
    included: [
      'Wykończenie pod klucz w cenie (w systemie 50/50 nie ma zakupu bez niego): kuchnia z zabudową i AGD, łóżko i meble, pościel i ręczniki, lampy i TV, leżaki z parasolem, ogród z oświetleniem, moskitiery, home staging i montaż.',
      'Willa 90 m² z prywatnym basenem i tarasem, działka 124–143 m².',
      'Zarządzanie najmem na miejscu. Prowizja operatora: 20% dochodu po kosztach.',
      'Leasehold na 30 lat rejestrowany w Land Department, z opcją odnowienia zgodnie z tajskim prawem.',
    ],
    termsTitle: 'Warunki, o których warto wiedzieć',
    terms: [
      'Start budowy etapu II: styczeń 2027. Planowane zakończenie: grudzień 2027. Raty i odsetki ruszają po uruchomieniu obiektu.',
      'Rezerwacja: opłata dzierżawna za 2 lata z góry. Roczna opłata dzierżawna wynosi 45 000–50 000 THB i nie wchodzi w cenę willi.',
      'Szczegółowe warunki płatności w ratach określa umowa. Informacje na stronie nie stanowią oferty w rozumieniu prawa.',
    ],
    ask: 'Zapytaj na WhatsAppie',
    message: 'Cześć, interesuje mnie willa w Harmony Life Oasis w systemie 50/50.',
    folder: 'Pobierz folder (PDF)',
    panel: 'Zobacz wille w panelu',
    sidebar: 'Główna oferta: 10 willi Typu A pod klucz za 6,2 mln THB w systemie 50/50, druga połowa w ratach przez 3 lata.',
  },
  en: {
    banner: { tag: 'New offer · Oasis', title: 'Half now, half in instalments.', text: 'A turnkey villa on Koh Samui for 6.2M THB. Only 10 villas on the 50/50 plan.', cta: 'See the offer' },
    eyebrow: 'Main offer · phase II',
    title: '10 villas on a 50/50 plan',
    lead: 'A 1-bedroom villa (Type A), turnkey. You pay half during construction and the other half in 12 quarterly instalments once the development is open.',
    priceLabel: 'Villa price, turnkey',
    paymentLabel: 'Quarterly instalment',
    rateLabel: 'Interest',
    rate: '7% a year',
    stepsTitle: 'How you pay',
    steps: [
      { title: 'On signing the agreement', text: 'First payment.' },
      { title: 'Foundations, pool and pillars completed', text: 'Second payment.' },
      { title: 'Once the development is open', text: '12 quarterly instalments over 3 years, with interest on the outstanding amount.' },
    ],
    villasTitle: 'Villas in this offer',
    villasNote: 'As of 22 December 2026. The offer panel shows current availability.',
    scheduleTitle: 'Instalment schedule per villa (THB)',
    no: 'No.',
    principal: 'Principal',
    interest: 'Interest',
    payment: 'To pay',
    balance: 'Remaining',
    totalLabel: 'Total per villa',
    interestIncluded: 'including interest of',
    includedTitle: 'What you get',
    included: [
      'Turnkey furnishing included (it is not optional on the 50/50 plan): fitted kitchen with appliances, bed and furniture, linen and towels, lamps and TV, sun loungers with a parasol, garden with lighting, mosquito screens, home staging and installation.',
      'A 90 m² villa with a private pool and terrace, on a 124–143 m² plot.',
      'On-site rental management. Operator fee: 20% of income after costs.',
      '30-year leasehold registered at the Land Department, with a renewal option under Thai law.',
    ],
    termsTitle: 'Terms worth knowing',
    terms: [
      'Phase II construction starts in January 2027. Planned completion: December 2027. Instalments and interest start once the development is open.',
      'Reservation: 2 years of lease fee paid upfront. The annual lease fee is 45,000–50,000 THB and is not part of the villa price.',
      'Detailed instalment terms are set out in the agreement. Information on this page is not a binding offer.',
    ],
    ask: 'Ask on WhatsApp',
    message: 'Hi, I am interested in a villa at Harmony Life Oasis on the 50/50 plan.',
    folder: 'Download brochure (PDF, in Polish)',
    panel: 'See villas in the panel',
    sidebar: 'Main offer: 10 turnkey Type A villas at 6.2M THB on a 50/50 plan, the second half in instalments over 3 years.',
  },
  de: {
    banner: { tag: 'Neues Angebot · Oasis', title: 'Halb jetzt, halb in Raten.', text: 'Schlüsselfertige Villa auf Koh Samui für 6,2 Mio. THB. Nur 10 Villen im 50/50-Modell.', cta: 'Angebot ansehen' },
    eyebrow: 'Hauptangebot · Bauphase II',
    title: '10 Villen im 50/50-Modell',
    lead: 'Villa mit 1 Schlafzimmer (Typ A), schlüsselfertig. Die Hälfte zahlen Sie während des Baus, die andere Hälfte in 12 Quartalsraten, sobald die Anlage in Betrieb ist.',
    priceLabel: 'Villenpreis schlüsselfertig',
    paymentLabel: 'Quartalsrate',
    rateLabel: 'Zinssatz',
    rate: '7 % pro Jahr',
    stepsTitle: 'So zahlen Sie',
    steps: [
      { title: 'Nach Vertragsunterzeichnung', text: 'Erste Zahlung.' },
      { title: 'Fundamente, Pool und Pfeiler fertig', text: 'Zweite Zahlung.' },
      { title: 'Nach Inbetriebnahme der Anlage', text: '12 Quartalsraten über 3 Jahre, mit Zinsen auf den Restbetrag.' },
    ],
    villasTitle: 'Villen in diesem Angebot',
    villasNote: 'Stand 22.12.2026. Die aktuelle Verfügbarkeit zeigt das Angebotsportal.',
    scheduleTitle: 'Ratenplan je Villa (THB)',
    no: 'Rate',
    principal: 'Tilgung',
    interest: 'Zinsen',
    payment: 'Zahlbetrag',
    balance: 'Restbetrag',
    totalLabel: 'Gesamt je Villa',
    interestIncluded: 'davon Zinsen',
    includedTitle: 'Was Sie bekommen',
    included: [
      'Schlüsselfertige Einrichtung im Preis (im 50/50-Modell nicht abwählbar): Einbauküche mit Geräten, Bett und Möbel, Bettwäsche und Handtücher, Lampen und TV, Liegen mit Sonnenschirm, Garten mit Beleuchtung, Moskitonetze, Home Staging und Montage.',
      'Villa mit 90 m², privatem Pool und Terrasse, Grundstück 124–143 m².',
      'Vermietungsverwaltung vor Ort. Betreiberprovision: 20 % des Einkommens nach Kosten.',
      'Leasehold über 30 Jahre, beim Land Department eingetragen, mit Verlängerungsoption nach thailändischem Recht.',
    ],
    termsTitle: 'Bedingungen, die Sie kennen sollten',
    terms: [
      'Baubeginn Phase II: Januar 2027. Geplante Fertigstellung: Dezember 2027. Raten und Zinsen beginnen mit der Inbetriebnahme der Anlage.',
      'Reservierung: Pachtgebühr für 2 Jahre im Voraus. Die jährliche Pachtgebühr beträgt 45.000–50.000 THB und ist nicht im Villenpreis enthalten.',
      'Die genauen Ratenbedingungen regelt der Vertrag. Die Angaben auf dieser Seite sind kein verbindliches Angebot.',
    ],
    ask: 'Per WhatsApp fragen',
    message: 'Hallo, ich interessiere mich für eine Villa in Harmony Life Oasis im 50/50-Modell.',
    folder: 'Broschüre laden (PDF, auf Polnisch)',
    panel: 'Villen im Portal ansehen',
    sidebar: 'Hauptangebot: 10 schlüsselfertige Villen Typ A für 6,2 Mio. THB im 50/50-Modell, die zweite Hälfte in Raten über 3 Jahre.',
  },
}
