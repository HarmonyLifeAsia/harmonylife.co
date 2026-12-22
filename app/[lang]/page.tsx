import type { Metadata } from 'next'
import { getDictionary, hasLocale } from '../_i18n/dictionaries'
import { notFound } from 'next/navigation'
import Hero from '../_components/Hero'
import CounterBar from '../_components/CounterBar'
import OasisHomeOffer from '../_components/OasisHomeOffer'
import SectionHeading from '../_components/SectionHeading'
import ProjectCard from '../_components/ProjectCard'
import CinematicTour from '../_components/CinematicTour'
import MarqueeStrip from '../_components/MarqueeStrip'
import WhyInvestSection from '../_components/WhyInvestSection'
import LifestyleSection from '../_components/LifestyleSection'
import FounderSection from '../_components/FounderSection'
import TestimonialsCarousel from '../_components/TestimonialsCarousel'
import WhatsAppContact from '../_components/WhatsAppContact'
import NewsletterSection from '../_components/NewsletterSection'
import { visibleProjects, partnerProjects } from '../_data/projects'
import { CONTACT_EMAIL } from '../_data/site'
import { localizedAlternates, OG_LOCALE } from '../_i18n/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const dict = await getDictionary(lang)
  const title =
    lang === 'pl'
      ? 'Harmony Life — inwestycje na Koh Samui'
      : lang === 'de'
        ? 'Harmony Life — Immobilien auf Koh Samui'
        : 'Harmony Life — Property on Koh Samui'
  return {
    title,
    description: dict.hero.subtitle,
    alternates: localizedAlternates(lang),
    openGraph: { locale: OG_LOCALE[lang] },
  }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)

  return (
    <>
      <CinematicTour lang={lang} />
      <OasisHomeOffer lang={lang} />
      <CounterBar />

      {/* Projects */}
      <section id="projects" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-14 flex justify-center">
            <SectionHeading
              eyebrow={dict.projects.eyebrow}
              title={dict.projects.title}
              subtitle={dict.projects.subtitle}
            />
          </div>
          {/* Available now — shown first */}
          <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-6">{dict.projects.availableNow}</p>
          <div className="grid gap-6">
            {[
              ...visibleProjects
                .filter((p) => p.status !== 'Sold Out')
                .sort((a, b) => {
                  const order = ['harmony-life-oasis', 'harmony-life-one', 'harmony-life-hill-2']
                  const ia = order.indexOf(a.slug), ib = order.indexOf(b.slug)
                  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
                }),
              // Projekty partnerskie zawsze na końcu listy „Dostępne teraz”.
              ...partnerProjects,
            ].map((project, i) => (
              <ProjectCard key={project.slug} project={project} index={i} lang={lang} />
            ))}
          </div>
          {/* Delivered / sold out — proof, shown below */}
          {visibleProjects.some((p) => p.status === 'Sold Out') && (
            <>
              <p className="text-ink/65 text-xs tracking-[0.3em] uppercase font-sans mt-16 mb-6">{dict.projects.delivered}</p>
              <div className="grid gap-6">
                {visibleProjects.filter((p) => p.status === 'Sold Out').map((project, i) => (
                  <ProjectCard key={project.slug} project={project} index={i} lang={lang} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <Hero />
      <MarqueeStrip />
      <WhyInvestSection />

      {/* Trust — polish developer, legal, community */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12 text-center max-w-2xl mx-auto">
            <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-4">{dict.trust.eyebrow}</p>
            <h2 className="font-serif text-3xl md:text-4xl text-ink leading-tight">{dict.trust.title}</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {dict.trust.items.map((item) => (
              <div key={item.title} className="bg-surface-soft border border-gold/20 rounded-xl p-8 hover:border-gold/35 transition-colors duration-300">
                <h3 className="font-serif text-xl text-ink mb-3">{item.title}</h3>
                <p className="text-ink/75 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LifestyleSection />
      <FounderSection />

      {/* Commitment — we stay after the sale */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-4">{dict.commitment.eyebrow}</p>
          <h2 className="font-serif text-3xl md:text-4xl text-ink mb-6">{dict.commitment.title}</h2>
          <p className="text-ink/65 text-lg leading-relaxed">{dict.commitment.body}</p>
        </div>
      </section>

      <TestimonialsCarousel />

      <NewsletterSection />

      {/* CTA / Contact */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <SectionHeading
                eyebrow={dict.contactSection.eyebrow}
                title={dict.contactSection.title}
                subtitle={dict.contactSection.subtitle}
                align="left"
              />

              <div className="mt-10 space-y-4">
                {[
                  { label: dict.contactSection.feature1, icon: 'M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
                  { label: dict.contactSection.feature2, icon: 'M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129' },
                  { label: dict.contactSection.feature3, icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
                ].map(({ label, icon }) => (
                  <div key={label} className="flex items-center gap-3 text-ink/75 text-sm">
                    <div className="w-8 h-8 rounded-full border border-gold/30 flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                      </svg>
                    </div>
                    {label}
                  </div>
                ))}
              </div>

              <div className="mt-10 pt-8 border-t border-gold/15">
                <p className="text-ink/65 text-xs tracking-wide mb-3 uppercase">{dict.contactSection.directContact}</p>
                <div className="flex flex-col gap-2">
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-gold hover:text-gold-light transition-colors text-sm cursor-pointer">
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-surface shadow-card border border-gold/15 rounded-xl p-8">
              <WhatsAppContact />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
