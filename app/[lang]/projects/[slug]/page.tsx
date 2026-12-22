import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { visibleProjects, getProjectBySlug } from '../../../_data/projects'
import { localizeProject, statusLabel, formatUnits } from '../../../_data/localizeProject'
import { SITE_URL, whatsappUrl } from '../../../_data/site'
import { getDictionary, hasLocale } from '../../../_i18n/dictionaries'
import { localizedAlternates, OG_LOCALE } from '../../../_i18n/seo'
import WhatsAppContact from '../../../_components/WhatsAppContact'
import GalleryLightbox from '../../../_components/GalleryLightbox'
import MediaGallery from '../../../_components/MediaGallery'
import OasisMedia from '../../../_components/OasisMedia'
import OasisInstallment from '../../../_components/OasisInstallment'
import { OASIS_INSTALLMENT_COPY, type OasisInstallmentLocale } from '../../../_data/oasisInstallment'
import { OasisTimeline, OasisLocationTimes, OasisClosing } from '../../../_components/OasisSections'
import { OASIS_COPY, type OasisLocale } from '../../../_data/oasisContent'
import { OASIS_MODEL_COPY, type OasisModelLocale } from '../../../_data/oasisModelContent'
import ProjectHero from '../../../projects/[slug]/ProjectHero'
import SolayaContent from '../../../solaya/SolayaContent'
import HlOneVillas from '../../../_components/HlOneVillas'
import { SOLAYA_COPY, SOLAYA_IMAGES, type SolayaLocale } from '../../../_data/solayaContent'

export function generateStaticParams() {
  return visibleProjects.flatMap(p => [
    { lang: 'en', slug: p.slug },
    { lang: 'pl', slug: p.slug },
    { lang: 'de', slug: p.slug },
  ])
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}): Promise<Metadata> {
  const { lang, slug } = await params
  const raw = getProjectBySlug(slug)
  if (!raw || raw.hidden || raw.partnerUrl) return {}

  if (slug === 'solaya-residence' && hasLocale(lang)) {
    const c = SOLAYA_COPY[lang]
    const url = `${SITE_URL}/${lang}/projects/solaya-residence`
    const img = `${SITE_URL}${SOLAYA_IMAGES.heroAerial}`
    const desc = `${c.hero.subtitle} ${c.about.paragraphs[0]}`
    return {
      title: `SOLAYA Residence — ${c.hero.title} | Harmony Life`,
      description: desc,
      alternates: { canonical: url },
      openGraph: {
        type: 'website', url, siteName: 'Harmony Life',
        title: `SOLAYA Residence — ${c.hero.title}`, description: c.hero.subtitle,
        images: [{ url: img, width: 1200, height: 630, alt: 'SOLAYA Residence — Plai Laem, Koh Samui' }],
      },
    }
  }

  if (!hasLocale(lang)) return {}
  const project = localizeProject(raw, await getDictionary(lang))
  return {
    title: project.name,
    description: project.description,
    alternates: localizedAlternates(lang, `/projects/${slug}`),
    openGraph: {
      title: `${project.name} | Harmony Life`,
      description: project.description,
      locale: OG_LOCALE[lang],
      url: `${SITE_URL}/${lang}/projects/${slug}`,
      images: [{ url: `${SITE_URL}${raw.thumbnail}`, alt: project.name }],
    },
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()

  const rawProject = getProjectBySlug(slug)
  if (!rawProject) notFound()
  // Projekt wygaszony: nigdy go nie pokazujemy, stare linki trafiają na listę projektów.
  if (rawProject.hidden) redirect(`/${lang}/#projects`)
  // Projekt partnerski: pełna oferta jest na stronie partnera.
  if (rawProject.partnerUrl) redirect(localizeProject(rawProject, await getDictionary(lang)).partnerUrl ?? rawProject.partnerUrl)

  // SOLAYA uses a dedicated, full bespoke sales page (12 sections) instead of
  // the generic project template.
  if (slug === 'solaya-residence') {
    const c = SOLAYA_COPY[lang as SolayaLocale]
    const solayaLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: 'SOLAYA Residence — Harmony Life',
          description: c.hero.subtitle,
          image: `${SITE_URL}${SOLAYA_IMAGES.heroAerial}`,
          brand: { '@type': 'Brand', name: 'Harmony Life' },
          category: 'Sea-view villas, Koh Samui',
        },
        {
          '@type': 'FAQPage',
          mainEntity: c.faq.items.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    }
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(solayaLd) }} />
        <SolayaContent lang={lang as SolayaLocale} />
      </>
    )
  }

  const dict = await getDictionary(lang)
  const t = dict.projectDetail
  const project = localizeProject(rawProject, dict)
  const consultUrl = whatsappUrl(dict.whatsapp.msgConsultProject.replace('{project}', project.name))

  const statusColors = {
    'Selling': 'bg-white/90 text-jungle border-jungle/30',
    'Ready': 'bg-white/90 text-jungle border-jungle/30',
    'Coming Soon': 'bg-white/90 text-gold border-gold/30',
    'Under Construction': 'bg-white/90 text-blue-700 border-blue-400/30',
    'Sold Out': 'bg-white/90 text-ink border-ink/10',
    'Partner': 'bg-white/90 text-gold border-gold/30',
  }

  // Oasis: 30/20/30/15/5 (potwierdzone przez Roberta 29.09.2026).
  const isOasis = slug === 'harmony-life-oasis'
  const paymentSchedule = slug === 'solaya-residence' && t.solayaPayment
    ? t.solayaPayment
    : [
        { stage: t.payment1Stage, percent: '—',   timing: t.payment1Timing },
        { stage: t.payment2Stage, percent: '30%', timing: t.payment2Timing },
        { stage: t.payment3Stage, percent: isOasis ? '20%' : '25%', timing: t.payment3Timing },
        { stage: t.payment4Stage, percent: '30%', timing: t.payment4Timing },
        { stage: t.payment5Stage, percent: isOasis ? '15%' : '10%', timing: t.payment5Timing },
        { stage: t.payment6Stage, percent: '5%',  timing: t.payment6Timing },
      ]

  return (
    <>
      <ProjectHero project={project} />

      {/* Key Specs Bar */}
      <section className="py-10 px-6 bg-sand border-b border-gold/15">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { label: t.bedroomsLabel,  value: project.bedrooms },
              { label: t.bathroomsLabel, value: project.bathrooms },
              { label: t.interiorLabel,  value: project.area },
              { label: t.landAreaLabel,  value: project.landArea },
              { label: t.poolLabel,      value: project.poolSize },
              { label: t.unitsLabel,     value: formatUnits(project, dict) },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <p className="text-ink/65 text-[10px] tracking-widest uppercase mb-1">{label}</p>
                <p className="text-ink font-medium text-sm">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-16">
            {isOasis && project.offer && <OasisInstallment lang={lang} offerUrl={project.offer} />}

            <div>
              <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-4">{t.aboutEyebrow}</p>
              <h2 className="font-serif text-3xl text-ink mb-6">{t.overviewTitle}</h2>
              <p className="text-ink/65 text-base leading-relaxed mb-4">{project.longDescription}</p>
            </div>

            {slug === 'harmony-life-one' && <HlOneVillas lang={lang} />}

            <div>
              <p className="font-serif text-2xl text-ink mb-6">{t.featuresTitle}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {project.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <svg className="w-4 h-4 text-gold flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-ink/70 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {slug === 'harmony-life-oasis' ? (
              <>
                <div className="rounded-xl border border-gold/30 bg-surface shadow-card p-8">
                  <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-3">
                    {OASIS_MODEL_COPY[lang as OasisModelLocale].teaser.eyebrow}
                  </p>
                  <p className="font-serif text-2xl text-ink mb-3">
                    {OASIS_MODEL_COPY[lang as OasisModelLocale].teaser.title}
                  </p>
                  <p className="text-ink/75 text-sm leading-relaxed mb-6 max-w-2xl">
                    {OASIS_MODEL_COPY[lang as OasisModelLocale].teaser.text}
                  </p>
                  <Link
                    href={`/${lang}/projects/harmony-life-oasis/model`}
                    className="inline-flex items-center gap-2 bg-btn text-btn-text px-7 py-3.5 text-sm font-medium tracking-wider uppercase hover:bg-btn-hover transition-colors duration-300 rounded-md"
                  >
                    {OASIS_MODEL_COPY[lang as OasisModelLocale].teaser.button}
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
                <OasisMedia
                  o={dict.oasis as unknown as Record<string, string>}
                  cf={dict.contactForm as unknown as Record<string, string>}
                  lang={lang as OasisLocale}
                />
              </>
            ) : (
              <>
                {project.images.length > 0 && (
                  <div>
                    <p className="font-serif text-2xl text-ink mb-6">{t.galleryTitle}</p>
                    <GalleryLightbox images={project.images} projectName={project.name} />
                  </div>
                )}

                {project.floorPlans && project.floorPlans.length > 0 && (
                  <div>
                    <p className="font-serif text-2xl text-ink mb-6">{t.floorPlansTitle}</p>
                    <MediaGallery
                      images={project.floorPlans}
                      alt={`${project.name} — ${t.floorPlansTitle}`}
                      cols={project.floorPlans.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}
                      sizes={project.floorPlans.length > 1 ? '(min-width: 1280px) 610px, (min-width: 640px) 50vw, 100vw' : '(min-width: 1280px) 1232px, 100vw'}
                      aspect="aspect-[4/3]"
                    />
                  </div>
                )}

                {project.construction && project.construction.length > 0 && (
                  <div>
                    <p className="font-serif text-2xl text-ink mb-6">{t.constructionTitle}</p>
                    <MediaGallery
                      images={project.construction}
                      alt={`${project.name} — ${t.constructionTitle}`}
                      cols="grid-cols-1 sm:grid-cols-2 md:grid-cols-3"
                      sizes="(min-width: 1280px) 400px, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                      aspect="aspect-[4/3]"
                    />
                  </div>
                )}

                {project.youtubeId && (
                  <div>
                    <p className="font-serif text-2xl text-ink mb-6">{dict.oasis.videoTitle}</p>
                    <div className="aspect-video w-full overflow-hidden rounded-xl border border-gold/30">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${project.youtubeId}`}
                        title={dict.oasis.videoTitle}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {project.bookingUrl ? (
              <div>
                <p className="font-serif text-2xl text-ink mb-4">{t.bookStayTitle}</p>
                <a
                  href={project.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-btn text-btn-text px-7 py-3.5 text-sm font-medium tracking-wider uppercase hover:bg-btn-hover transition-colors duration-300 rounded-md cursor-pointer"
                >
                  {t.bookStayCta}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              </div>
            ) : (
              <div>
                <p className="font-serif text-2xl text-ink mb-6">{t.paymentTitle}</p>
                <div className="space-y-3">
                  {paymentSchedule.map(({ stage, percent, timing }) => (
                    <div key={stage} className="flex items-center justify-between py-3 border-b border-gold/15">
                      <div>
                        <p className="text-ink text-sm font-medium">{stage}</p>
                        <p className="text-ink/65 text-xs mt-0.5">{timing}</p>
                      </div>
                      <div className="font-serif text-xl text-gradient-gold">{percent}</div>
                    </div>
                  ))}
                </div>
                {slug === 'harmony-life-oasis' && (
                  <p className="text-ink/75 text-sm mt-4">{OASIS_COPY[lang as OasisLocale].stageNote}</p>
                )}
              </div>
            )}

            {slug === 'harmony-life-oasis' && <OasisTimeline lang={lang as OasisLocale} />}

            <div>
              <p className="font-serif text-2xl text-ink mb-6">{t.locationTitle}</p>
              {slug === 'harmony-life-oasis' && <OasisLocationTimes lang={lang as OasisLocale} />}
              {project.locationImage && (
                <div className="mb-6">
                  <MediaGallery
                    images={[project.locationImage]}
                    alt={`${project.name} — ${t.locationTitle}`}
                    cols="grid-cols-1"
                    sizes="(min-width: 1280px) 1232px, 100vw"
                    aspect="aspect-[4/3]"
                  />
                </div>
              )}
              {project.mapEmbed ? (
                <div className="rounded-xl border border-gold/30 overflow-hidden">
                  <iframe
                    src={project.mapEmbed}
                    title={`${project.name} — ${t.locationTitle}`}
                    width="100%"
                    height="320"
                    style={{ border: 0, display: 'block', filter: 'grayscale(0.3) contrast(1.05)' }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  <a
                    href={project.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-surface text-ink/70 hover:text-gold text-xs tracking-wider uppercase py-3 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {dict.contactPage.openInMaps}
                  </a>
                </div>
              ) : (
                <div
                  className="rounded-xl border border-gold/30 overflow-hidden flex items-center justify-center"
                  style={{ height: '300px', background: 'linear-gradient(135deg, #E4E8E0, #F4EEE4)' }}
                >
                  <div className="text-center">
                    <svg className="w-10 h-10 text-gold mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <p className="text-gold text-xs tracking-widest uppercase">Google Maps</p>
                    <p className="text-ink/65 text-xs mt-1">{project.location}</p>
                  </div>
                </div>
              )}
            </div>

            {slug === 'harmony-life-oasis' && (
              <OasisClosing lang={lang as OasisLocale} consultLabel={dict.nav.bookConsultation} consultHref={consultUrl} />
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-surface shadow-card border border-gold/30 rounded-xl p-6">
                <p className="text-ink/65 text-xs tracking-wider uppercase mb-1">{t.startingFrom}</p>
                <p className="font-serif text-3xl text-gradient-gold mb-3">{project.priceFrom}</p>
                <span className={`inline-flex text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-full border font-medium ${statusColors[project.status]}`}>
                  {statusLabel(project.status, dict)}
                </span>
                {isOasis && (
                  <p className="mt-4 border-t border-gold/15 pt-4 text-xs leading-relaxed">
                    <a href="#oferta-50-50" className="font-medium text-gold hover:underline">
                      {OASIS_INSTALLMENT_COPY[lang as OasisInstallmentLocale].sidebar}
                    </a>
                  </p>
                )}

                <div className="mt-6 space-y-3">
                  <a
                    href={consultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-btn text-btn-text py-3.5 text-sm font-medium tracking-wider hover:bg-btn-hover transition-colors cursor-pointer"
                  >
                    {dict.nav.bookConsultation}
                  </a>
                  <a
                    href={project.offer ?? `/${lang}/contact`}
                    target={project.offer ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full border border-gold/30 text-ink/70 hover:text-gold hover:border-gold py-3.5 text-sm transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {t.downloadBrochure}
                  </a>
                  {slug === 'harmony-life-oasis' && (
                    <Link
                      href={`/${lang}/projects/harmony-life-oasis/model`}
                      className="flex items-center justify-center gap-2 w-full border border-gold/30 text-ink/70 hover:text-gold hover:border-gold py-3.5 text-sm transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      {OASIS_MODEL_COPY[lang as OasisModelLocale].teaser.button}
                    </Link>
                  )}
                </div>
              </div>

              <div id="enquire" className="scroll-mt-24 bg-surface shadow-card border border-gold/15 rounded-xl p-6">
                <p className="font-serif text-lg text-ink mb-4">{t.enquireTitle}</p>
                <WhatsAppContact project={project.name} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
