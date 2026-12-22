import Image from 'next/image'
import Link from 'next/link'
import { OASIS_INSTALLMENT, OASIS_INSTALLMENT_COPY, type OasisInstallmentLocale } from '../_data/oasisInstallment'

// Duży blok oferty 50/50 na stronie głównej, zaraz pod filmem.
export default function OasisHomeOffer({ lang }: { lang: OasisInstallmentLocale }) {
  const t = OASIS_INSTALLMENT_COPY[lang]
  const { signingPercent, foundationsPercent } = OASIS_INSTALLMENT
  const percents = [signingPercent, foundationsPercent, 100 - signingPercent - foundationsPercent]

  return (
    <section className="dark-island bg-primary px-6 py-20 md:py-28">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-5">{t.banner.tag}</p>
          <p className="font-serif text-8xl md:text-9xl text-gold leading-none mb-4">50/50</p>
          <h2 className="font-serif text-3xl md:text-5xl text-ink leading-tight mb-5">{t.banner.title}</h2>
          <p className="text-ink/75 text-lg leading-relaxed mb-8 max-w-xl">{t.lead}</p>

          <ol className="grid sm:grid-cols-3 gap-3 mb-8">
            {t.steps.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-gold/25 bg-surface p-4">
                <p className="font-serif text-4xl text-gold mb-2">{percents[i]}%</p>
                <p className="text-ink text-sm leading-snug">{step.title}</p>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <div>
              <p className="text-ink/65 text-xs tracking-[0.2em] uppercase font-sans mb-1">{t.priceLabel}</p>
              <p className="font-serif text-3xl text-ink whitespace-nowrap">
                {(OASIS_INSTALLMENT.priceTHB / 1_000_000).toLocaleString(lang)} {lang === 'pl' ? 'mln' : lang === 'de' ? 'Mio.' : 'M'} THB
              </p>
            </div>
            <Link
              href={`/${lang}/projects/harmony-life-oasis#oferta-50-50`}
              className="inline-flex items-center gap-2 bg-btn text-btn-text px-8 py-4 text-sm font-medium tracking-wider hover:opacity-90 transition-opacity"
            >
              {t.banner.cta} →
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/3] lg:aspect-[4/5] rounded-2xl overflow-hidden">
          <Image
            src="/images/projects/harmony-life-oasis/gallery/01.webp"
            alt="Harmony Life Oasis"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
