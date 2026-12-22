export interface Project {
  slug: string
  name: string
  tagline: string
  description: string
  longDescription: string
  type: string
  bedrooms: string
  bathrooms: string
  priceFrom: string
  units: number
  area: string
  landArea: string
  poolSize: string
  status: 'Selling' | 'Coming Soon' | 'Under Construction' | 'Sold Out' | 'Ready' | 'Partner'
  location: string
  features: string[]
  accentColor: string
  gradientFrom: string
  gradientTo: string
  images: string[]
  thumbnail: string
  mapEmbed?: string
  mapLink?: string
  floorPlans?: string[] // floor-plan cards (replaces the generic floor-plan placeholder)
  youtubeId?: string // YouTube video (replaces the 3D visualisation placeholder)
  offer?: string // "OFFER" button link (e.g. Canva presentation)
  construction?: string[] // construction-progress gallery
  locationImage?: string // illustrated location map with key points
  bookingUrl?: string // delivered/rentable project — show a "book your stay" CTA instead of payment schedule
  available?: number // units currently for sale (shown as "3 of 10" next to units)
  promoNote?: string // short promotion line under the price on cards and partner pages (localized via projectContent)
  hidden?: boolean // phased out: kept in data, never shown; lists, sitemap and partners skip it, its page redirects to the projects list
  partnerUrl?: string // partner project sold in cooperation: the card links to this site (localized via projectContent), no subpage here; left out of the counter, sitemap and partner pages
}

export const projects: Project[] = [
  {
    slug: 'harmony-life-one',
    name: 'Harmony Life One',
    tagline: '10 boho villas, built and renting — 3 for sale',
    description: 'Our first estate: 10 boho-style villas, built, furnished and renting for years. Three villas — no. 4, 6 and 10 — are back on sale at ฿8.9M each.',
    longDescription: 'Harmony Life One was our first project on Koh Samui: 10 boho-style villas built to European standards, with 2–3 bedrooms and 136–197 m² of living space, each with a private pool. The estate is completed, furnished and has been operating in short-term rental for years, with our own team on site looking after guests, maintenance and owner settlements. Three villas — no. 4, 6 and 10 — are now back on sale. A villa bought today enters the rental pool from the day of purchase, with no construction phase to wait for. Rental income depends on occupancy, season and running costs.',
    type: 'Villas',
    bedrooms: '2–3',
    bathrooms: '3',
    priceFrom: '฿8.9M · $273,000',
    units: 10,
    available: 3,
    area: '136–197 m²',
    landArea: 'N/A',
    poolSize: 'Private pool',
    status: 'Ready',
    location: 'Koh Samui',
    features: [
      'Boho-style architecture',
      'Private pool per villa',
      'European construction standards',
      '2–3 bedrooms',
      '3 bathrooms',
      'Tropical garden',
      'Smart home system',
      'Full management available',
    ],
    accentColor: '#C9A876',
    gradientFrom: '#2D4A3E',
    gradientTo: '#1a2e24',
    thumbnail: '/images/projects/harmony-life-one/basen-dzien.webp',
    images: [
      '/images/projects/harmony-life-one/basen-dzien.webp',
      '/images/projects/harmony-life-one/real/15.webp',
      '/images/projects/harmony-life-one/real/08.webp',
      '/images/projects/harmony-life-one/real/02.webp',
      '/images/projects/harmony-life-one/real/13.webp',
      '/images/projects/harmony-life-one/real/16.webp',
      '/images/projects/harmony-life-one/basen-lezaki.webp',
      '/images/projects/harmony-life-one/real/18.webp',
      '/images/projects/harmony-life-one/real/25.webp',
    ],
    mapEmbed: 'https://www.google.com/maps?q=9.5483084,100.0526437&z=16&output=embed',
    mapLink: 'https://maps.app.goo.gl/JUGLbQrzHQAQDXbu7',
    bookingUrl: 'https://www.harmonylife.asia',
  },
  {
    slug: 'harmony-life-hill',
    name: 'Harmony Life Hill',
    tagline: 'Hillside Pool Villas — Fully Sold Out',
    description: '6 exclusive hillside villas with panoramic ocean views — sold out. Perched above the island with breath-taking views.',
    longDescription: 'Harmony Life Hill is a complex of exclusive villas set on the hills of Koh Samui, each with panoramic views of the ocean and tropical landscape. Every villa features 3 bedrooms, 3 bathrooms, 240 m² of living space, a private pool, and terraces with spectacular views. The project is fully sold out — a testament to the enduring demand for quality on Koh Samui.',
    type: 'Pool Villas',
    bedrooms: '3',
    bathrooms: '3',
    priceFrom: 'Sold Out',
    units: 6,
    area: '240 m²',
    landArea: 'Hillside plot',
    poolSize: 'Private infinity pool',
    status: 'Sold Out',
    location: 'Hillside, Koh Samui',
    features: [
      'Panoramic ocean views',
      'Private infinity pool',
      '3 bedrooms + 3 bathrooms',
      '240 m² living space',
      'Private terraces',
      'European construction',
      'Modern architecture',
      'Privacy & exclusivity',
    ],
    accentColor: '#C9A876',
    gradientFrom: '#1a2e3e',
    gradientTo: '#0d1a2e',
    thumbnail: '/images/projects/harmony-life-hill/01.webp',
    images: [
      '/images/projects/harmony-life-hill/01.webp',
      '/images/projects/harmony-life-hill/02.webp',
      '/images/projects/harmony-life-hill/03.webp',
      '/images/projects/harmony-life-hill/04.webp',
      '/images/projects/harmony-life-hill/05.webp',
      '/images/projects/harmony-life-hill/06.webp',
      '/images/projects/harmony-life-hill/07.webp',
      '/images/projects/harmony-life-hill/08.webp',
      '/images/projects/harmony-life-hill/09.webp',
      '/images/projects/harmony-life-hill/10.webp',
      '/images/projects/harmony-life-hill/11.webp',
      '/images/projects/harmony-life-hill/12.webp',
      '/images/projects/harmony-life-hill/13.webp',
      '/images/projects/harmony-life-hill/14.webp',
    ],
    mapEmbed: 'https://www.google.com/maps?q=9.547741,100.049985&z=16&output=embed',
    mapLink: 'https://maps.app.goo.gl/8sUwh8V3YPaLmvoPA',
    floorPlans: [
      '/images/projects/harmony-life-hill/plan-01.webp',
      '/images/projects/harmony-life-hill/plan-02.webp',
    ],
    construction: [
      '/images/projects/harmony-life-hill/construction/01.webp',
      '/images/projects/harmony-life-hill/construction/02.webp',
      '/images/projects/harmony-life-hill/construction/03.webp',
      '/images/projects/harmony-life-hill/construction/04.webp',
      '/images/projects/harmony-life-hill/construction/05.webp',
      '/images/projects/harmony-life-hill/construction/06.webp',
      '/images/projects/harmony-life-hill/construction/07.webp',
      '/images/projects/harmony-life-hill/construction/08.webp',
      '/images/projects/harmony-life-hill/construction/09.webp',
    ],
    youtubeId: 'oSSdVyCl41Q',
  },
  {
    slug: 'harmony-life-hill-2',
    name: 'Harmony Life Hill 2',
    tagline: '5 Premium Hillside Villas — Phase Two',
    description: 'The second phase of our award-winning Hill project. 5 even more spacious premium villas with infinity pools and panoramic ocean terraces.',
    longDescription: 'Harmony Life Hill 2 builds on the success of the first phase, offering 5 even more spacious and luxurious villas. Each property features 3 bedrooms, 3 bathrooms, 200 m² of living space, a private infinity pool, and expansive terraces with panoramic views of the ocean and tropical landscape. The project combines modern design with tropical elements and the finest finishing materials.',
    type: 'Premium Villas',
    bedrooms: '3',
    bathrooms: '3',
    priceFrom: 'Contact for pricing',
    units: 5,
    area: '200 m²',
    landArea: 'Hillside plot',
    poolSize: 'Private infinity pool',
    status: 'Selling',
    location: 'Hillside, Koh Samui',
    features: [
      'Panoramic ocean & jungle views',
      'Private infinity pool',
      '3 bedrooms + 3 bathrooms',
      '200 m² living space',
      'Expansive ocean-view terraces',
      'Top-grade finishing materials',
      'Modern tropical architecture',
      'European construction standards',
    ],
    accentColor: '#C9A876',
    gradientFrom: '#1a2e3a',
    gradientTo: '#0d1e2e',
    thumbnail: '/images/projects/harmony-life-hill-2/01.webp',
    images: [
      '/images/projects/harmony-life-hill-2/01.webp',
      '/images/projects/harmony-life-hill-2/02.webp',
      '/images/projects/harmony-life-hill-2/03.webp',
      '/images/projects/harmony-life-hill-2/04.webp',
      '/images/projects/harmony-life-hill-2/05.webp',
      '/images/projects/harmony-life-hill-2/06.webp',
      '/images/projects/harmony-life-hill-2/07.webp',
      '/images/projects/harmony-life-hill-2/08.webp',
      '/images/projects/harmony-life-hill-2/09.webp',
      '/images/projects/harmony-life-hill-2/10.webp',
      '/images/projects/harmony-life-hill-2/11.webp',
      '/images/projects/harmony-life-hill-2/12.webp',
    ],
    mapEmbed: 'https://www.google.com/maps?q=9.547485,100.049810&z=16&output=embed',
    mapLink: 'https://maps.app.goo.gl/uxhTfe3ri1rPHRKe9',
    floorPlans: [
      '/images/projects/harmony-life-hill/plan-01.webp',
      '/images/projects/harmony-life-hill/plan-02.webp',
    ],
    construction: [
      '/images/projects/harmony-life-hill-2/construction/01.webp',
    ],
  },
  {
    slug: 'harmony-life-oasis',
    name: 'Harmony Life Oasis',
    tagline: '53 Villas in Plai Laem — Tropical Oasis',
    description: 'A tropical oasis of 53 villas in Plai Laem, most with sea views, in layouts from 1 to 4 bedrooms — for investors and for island living.',
    longDescription: 'Harmony Life Oasis is an estate of 53 villas designed as a tropical oasis, on a 13,600 m² plot in the Plai Laem district. The development offers a wide range of layouts — from 1 to 4 bedrooms, with areas from 90 to 345 m² — and thanks to the slope of the land most villas have a sea view. On-site amenities include a reception, a café with a kids club and parking, making the project a good fit both for investors interested in rental and for families planning to live on Koh Samui permanently.',
    type: 'Villas',
    bedrooms: '1–4',
    bathrooms: '1–4',
    // Cena z wykończeniem pod klucz (decyzja Roberta 22.12.2026); oferta 50/50 w oasisInstallment.ts.
    priceFrom: '฿6.2M · $190,000',
    promoNote: '50/50 plan: 10 turnkey villas at ฿6.2M, the second half in instalments over 3 years.',
    units: 53,
    area: '90–345 m²',
    landArea: '123–432 m²',
    poolSize: 'Private pool',
    status: 'Selling',
    location: 'Koh Samui',
    features: [
      'Sea views from most villas',
      '1–4 bedroom layouts',
      '90–345 m² living areas',
      'Private pool per villa',
      'On-site café with kids club',
      'Reception & concierge',
      '24/7 security & CCTV',
      'Scooter parking',
      'European quality construction',
      'Rental management available',
    ],
    accentColor: '#C9A876',
    gradientFrom: '#2a3a2a',
    gradientTo: '#1a2e1a',
    thumbnail: '/images/projects/harmony-life-oasis/gallery/01.webp',
    images: [
      '/images/projects/harmony-life-oasis/gallery/01.webp',
      '/images/projects/harmony-life-oasis/gallery/02.webp',
      '/images/projects/harmony-life-oasis/gallery/03.webp',
      '/images/projects/harmony-life-oasis/gallery/04.webp',
      '/images/projects/harmony-life-oasis/gallery/05.webp',
      '/images/projects/harmony-life-oasis/gallery/06.webp',
    ],
    mapEmbed: 'https://www.google.com/maps?q=9.565041,100.070399&z=16&output=embed',
    mapLink: 'https://maps.app.goo.gl/czYyjxXiJLCNtgww9',
    offer: 'https://panel.harmonylife.asia/p/HLOASIS/units',
  },
  {
    slug: 'solaya-residence',
    name: 'SOLAYA Residence',
    tagline: 'Sea-view villas · Plai Laem',
    description: 'Modern 2–3 bedroom sea-view villas in Plai Laem — European build quality, fully managed by Harmony Life.',
    longDescription: 'SOLAYA Residence is a new Harmony Life villa project in the prestigious Plai Laem district of Koh Samui: 2–3 bedroom villas, including a flagship type with a private rooftop terrace. Every villa has a sea or panoramic view, a private pool and tropical garden. European build quality, a leasehold structure registered with the Land Department, and full rental management by one team — from construction to quarterly settlements.',
    type: 'Premium Villas',
    bedrooms: '2–3 BR',
    bathrooms: '2–3',
    priceFrom: '฿11.9M · $365,000',
    units: 19,
    area: '194–342 m²',
    landArea: '212–498 m²',
    poolSize: 'Private pool 32–38 m²',
    status: 'Selling',
    location: 'Plai Laem, Koh Samui',
    features: [
      'Sea or panoramic views',
      '2–3 bedroom villas',
      'Private pool & tropical garden',
      'Flagship rooftop-terrace type',
      'European build quality',
      'Full rental management',
    ],
    accentColor: '#C9A876',
    gradientFrom: '#1e2e2a',
    gradientTo: '#1a1a2e',
    thumbnail: '/images/projects/solaya/v2/01-basen-morze.webp',
    images: [
      '/images/projects/solaya/v2/01-basen-morze.webp',
      '/images/projects/solaya/v2/01-basen-morze.webp',
      '/images/projects/solaya/v2/01-basen-morze.webp',
      '/images/projects/solaya/v2/01-basen-morze.webp',
    ],
    mapEmbed: 'https://www.google.com/maps?q=9.566021,100.068411&z=15&output=embed',
    mapLink: 'https://maps.app.goo.gl/WUvviriZTrdL1kSb7',
    offer: 'https://panel.harmonylife.asia/p/SOLV/units',
    hidden: true,
  },
  {
    // Projekt partnerski (6.12.2026): Hillyard Grove, deweloper Banyan Grove Development, Mae Nam.
    // Dane z repo HGSamui (data/villa-types.ts i słownik strony hgsamui.com). Karta prowadzi na
    // hgsamui.com; bez podstrony, licznika, mapy strony i programu partnerskiego (partnerUrl).
    // Kwota USD przeliczona kursem z kart Oasis i One (ok. 32,5 THB) [DO SPRAWDZENIA].
    slug: 'hillyard-grove',
    name: 'Hillyard Grove',
    tagline: '31 private pool villas in Mae Nam — partner project',
    description: 'An estate of 31 pool villas on a hillside above Mae Nam: 1–5 bedrooms, a clubhouse with gym, spa garden and café. First villas in December 2027. Sold in partnership with the developer.',
    longDescription: 'Hillyard Grove is a private estate of 31 pool villas on a quiet hillside above Mae Nam, Koh Samui. Four villa types from 105 to 350 m², each with its own pool, plus a clubhouse with a gym, spa garden and healthy café. Owners can live in the villa, rent it out themselves or place it in a shared rental pool. Harmony Life sells the project in partnership with the developer; the full offer is on hgsamui.com.',
    type: 'Pool villas',
    bedrooms: '1–5',
    bathrooms: '—',
    priceFrom: '฿6.9M · $212,000',
    units: 31,
    area: '105–350 m²',
    landArea: '250–550 m²',
    poolSize: 'Private pool',
    status: 'Partner',
    location: 'Mae Nam, Koh Samui',
    features: [
      'Private pool at every villa',
      'Clubhouse: gym, spa garden, healthy café',
      '1–5 bedroom layouts',
      '105–350 m² living areas',
      'Shared rental pool option',
      '5–20 min to beaches, airport and hospital',
    ],
    accentColor: '#C9A876',
    gradientFrom: '#2a3a2a',
    gradientTo: '#1a2e1a',
    thumbnail: '/images/projects/hillyard-grove/osiedle-zmierzch.webp',
    images: [
      '/images/projects/hillyard-grove/osiedle-zmierzch.webp',
      '/images/projects/hillyard-grove/frangipani-z-lotu.webp',
      '/images/projects/hillyard-grove/cassia-basen-wieczor.webp',
      '/images/projects/hillyard-grove/payom-salon.webp',
    ],
    partnerUrl: 'https://hgsamui.com/en',
  },
]

// Our own projects shown in lists, the sitemap and partner pages (hidden ones stay reachable by URL).
export const visibleProjects: Project[] = projects.filter((p) => !p.hidden && !p.partnerUrl)
// Partner projects: only on the home page, after our own projects.
export const partnerProjects: Project[] = projects.filter((p) => !p.hidden && !!p.partnerUrl)

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
