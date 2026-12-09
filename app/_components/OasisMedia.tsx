import MediaGallery from './MediaGallery'
import VillaQuickContact from './VillaQuickContact'
import SentBanner from './SentBanner'
import OasisVillaMapSection from './OasisVillaMapSection'
import { OasisVillaSpecs, OasisSpecsNote, OasisFinishing, OasisFurnishing, OasisManagement } from './OasisSections'
import { OasisTypePromo } from './OasisPromo'
import type { OasisLocale } from '../_data/oasisContent'
import { OASIS_PROMO, type OasisPromoCopy } from '../_data/oasisPromo'
import {
  OASIS_MAIN_GALLERY,
  OASIS_CONSTRUCTION,
  OASIS_CONSTRUCTION_DATE,
  OASIS_YOUTUBE_ID,
  OASIS_OFFER_URL,
  OASIS_VILLAS,
} from '../_data/oasis'

// Oasis-only media sections: development gallery, villa types (floor plan +
// visualisations + CTAs), finishing standard, furnishing, rental management,
// construction progress, and a video.
// `o` is dict.oasis, `cf` is dict.contactForm, `promo` is dict.oasisPromo.
export default function OasisMedia({ o, cf, promo, lang }: { o: Record<string, string>; cf: Record<string, string>; promo: OasisPromoCopy; lang: OasisLocale }) {
  return (
    <>
      <SentBanner title={cf.successTitle} text={cf.successText} />

      {/* Interactive villa site plan (WIP) */}
      <OasisVillaMapSection />

      {/* Development gallery */}
      <div>
        <p className="font-serif text-2xl text-ink mb-6">{o.mainGalleryTitle}</p>
        <MediaGallery images={OASIS_MAIN_GALLERY} alt="Harmony Life Oasis" placeholderLabel={o.imageComing} />
      </div>

      {/* Villa types */}
      <div>
        <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-3">{o.villaTypesSubtitle}</p>
        <p className="font-serif text-2xl text-ink mb-8">{o.villaTypesTitle}</p>
        <div className="space-y-14">
          {OASIS_VILLAS.map((v) => (
            <div key={v.id} id={`villa-${v.id}`} className="scroll-mt-24 border-t border-gold/15 pt-8 first:border-0 first:pt-0">
              <h3 className="font-serif text-xl text-ink mb-1">{o[v.nameKey]}</h3>
              <OasisVillaSpecs villa={v} lang={lang} />
              {v.id === OASIS_PROMO.villaTypeId && <OasisTypePromo lang={lang} c={promo} />}

              <p className="text-ink/65 text-[10px] tracking-widest uppercase mb-2">{o.floorPlanLabel}</p>
              <div className="mb-6">
                <MediaGallery
                  images={v.floorPlans}
                  alt={`${o[v.nameKey]} — ${o.floorPlanLabel}`}
                  placeholderLabel={o.imageComing}
                  cols={v.floorPlans.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}
                  sizes={v.floorPlans.length > 1 ? '(min-width: 1280px) 610px, (min-width: 640px) 50vw, 100vw' : '(min-width: 1280px) 1232px, 100vw'}
                  aspect="aspect-[4/3]"
                />
              </div>

              <p className="text-ink/65 text-[10px] tracking-widest uppercase mb-2">{o.visualsLabel}</p>
              <MediaGallery images={v.images} alt={o[v.nameKey]} placeholderLabel={o.imageComing} cols="grid-cols-2 md:grid-cols-4" sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw" />

              <VillaQuickContact
                villaName={o[v.nameKey]}
                offerUrl={OASIS_OFFER_URL}
                downloadOffer={o.downloadOffer}
              />
            </div>
          ))}
        </div>
        <OasisSpecsNote lang={lang} />
      </div>

      <OasisFinishing lang={lang} />
      <OasisFurnishing lang={lang} />
      <OasisManagement lang={lang} />

      {/* Construction progress */}
      <div>
        <p className="font-serif text-2xl text-ink mb-1">{o.constructionTitle}</p>
        <p className="text-ink/65 text-sm mb-6">{o.constructionAsOf} {OASIS_CONSTRUCTION_DATE}</p>
        <MediaGallery images={OASIS_CONSTRUCTION} alt={o.constructionTitle} placeholderLabel={o.imageComing} />
      </div>

      {/* Video */}
      <div>
        <p className="font-serif text-2xl text-ink mb-6">{o.videoTitle}</p>
        {OASIS_YOUTUBE_ID ? (
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-gold/30">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${OASIS_YOUTUBE_ID}`}
              title={o.videoTitle}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div
            className="aspect-video w-full rounded-xl border border-gold/30 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #ECE4D6, #F4EEE4)' }}
          >
            <div className="text-center">
              <div className="w-16 h-16 border border-gold/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-7 h-7 text-gold ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <p className="text-gold text-xs tracking-widest uppercase">{o.videoComing}</p>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
