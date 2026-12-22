import {
  OASIS_INSTALLMENT as O,
  OASIS_INSTALLMENT_COPY,
  installmentSchedule,
  type OasisInstallmentLocale,
} from '../_data/oasisInstallment'
import { whatsappUrl } from '../_data/site'

// Główna oferta Oasis (system 50/50) na górze podstrony projektu.

const labelCls = 'text-ink/65 text-[10px] tracking-widest uppercase mb-1'
const headCls = 'font-serif text-xl text-ink mb-4'
const secondaryCls =
  'inline-flex items-center justify-center border border-gold/30 text-ink/80 hover:text-gold hover:border-gold px-6 py-3.5 text-sm tracking-wider transition-colors rounded-md cursor-pointer'

const TAG = { pl: 'pl-PL', en: 'en-GB', de: 'de-DE' }

export default function OasisInstallment({ lang, offerUrl }: { lang: OasisInstallmentLocale; offerUrl: string }) {
  const c = OASIS_INSTALLMENT_COPY[lang]
  const s = installmentSchedule()
  const n = (v: number) => v.toLocaleString(TAG[lang], { useGrouping: 'always' })
  const thb = (v: number) => `${n(v)} THB`
  const percents = [O.signingPercent, O.foundationsPercent, 100 - O.signingPercent - O.foundationsPercent]

  return (
    <div id="oferta-50-50" className="scroll-mt-24 rounded-xl border-2 border-gold/50 bg-surface shadow-card p-6 sm:p-8">
      <p className="text-gold text-xs tracking-[0.3em] uppercase font-sans mb-3">{c.eyebrow}</p>
      <h2 className="font-serif text-3xl sm:text-4xl text-ink mb-4">{c.title}</h2>
      <p className="text-ink/75 text-base leading-relaxed mb-8 max-w-2xl">{c.lead}</p>

      <dl className="grid sm:grid-cols-3 gap-4 mb-10">
        {[
          [c.priceLabel, thb(O.priceTHB)],
          [c.paymentLabel, `12 × ${n(s.payment)}`],
          [c.rateLabel, c.rate],
        ].map(([label, value]) => (
          <div key={label} className="bg-sand rounded-xl p-5">
            <dt className={labelCls}>{label}</dt>
            <dd className="font-serif text-2xl text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className={headCls}>{c.stepsTitle}</h3>
      <ol className="mb-10">
        {c.steps.map((step, i) => (
          <li key={step.title} className="flex gap-4 py-4 border-b border-gold/15">
            <span className="font-serif text-2xl text-gradient-gold w-16 flex-shrink-0">{percents[i]}%</span>
            <div>
              <p className="text-ink text-sm font-medium">{step.title}</p>
              <p className="text-ink/65 text-sm mt-0.5">{step.text}</p>
              <p className="text-gold text-sm mt-1 tabular-nums">{thb((O.priceTHB * percents[i]) / 100)}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className={headCls}>{c.villasTitle}</h3>
      <ul className="flex flex-wrap gap-2 mb-2">
        {O.villas.map((v) => (
          <li key={v} className="bg-sand rounded-lg w-12 h-12 flex items-center justify-center font-serif text-xl text-ink">{v}</li>
        ))}
      </ul>
      <p className="text-ink/65 text-xs mb-10">{c.villasNote}</p>

      <h3 className={headCls}>{c.scheduleTitle}</h3>
      {/* Bez poziomego przewijania: kolumna „Zostaje” tylko od sm. */}
      <table className="w-full text-xs sm:text-sm tabular-nums text-right mb-3">
        <thead>
          <tr className="text-ink/65 text-[10px] tracking-widest uppercase border-b border-gold/30">
            <th className="text-left font-normal py-2">{c.no}</th>
            <th className="font-normal py-2">{c.principal}</th>
            <th className="font-normal py-2">{c.interest}</th>
            <th className="font-normal py-2">{c.payment}</th>
            <th className="font-normal py-2 hidden sm:table-cell">{c.balance}</th>
          </tr>
        </thead>
        <tbody>
          {s.rows.map((row) => (
            <tr key={row.no} className="border-b border-gold/15 text-ink/75">
              <td className="text-left py-1.5">{row.no}</td>
              <td>{n(row.principal)}</td>
              <td>{n(row.interest)}</td>
              <td className="text-ink font-medium">{n(row.payment)}</td>
              <td className="hidden sm:table-cell">{n(row.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-ink text-sm mb-10">
        {c.totalLabel}: <strong>{thb(s.total)}</strong>, {c.interestIncluded} {thb(s.totalInterest)}.
      </p>

      {[
        [c.includedTitle, c.included],
        [c.termsTitle, c.terms],
      ].map(([title, items]) => (
        <div key={title as string} className="mb-8">
          <h3 className={headCls}>{title}</h3>
          <ul className="space-y-2">
            {(items as string[]).map((item) => (
              <li key={item} className="text-ink/75 text-sm leading-relaxed pl-4 border-l-2 border-gold/30">{item}</li>
            ))}
          </ul>
        </div>
      ))}

      <div className="flex flex-col sm:flex-row gap-3">
        <a
          href={whatsappUrl(c.message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center bg-btn text-btn-text px-7 py-3.5 text-sm font-medium tracking-wider hover:bg-btn-hover transition-colors rounded-md cursor-pointer"
        >
          {c.ask}
        </a>
        <a href={O.folder} target="_blank" rel="noopener noreferrer" className={secondaryCls}>{c.folder}</a>
        <a href={offerUrl} target="_blank" rel="noopener noreferrer" className={secondaryCls}>{c.panel}</a>
      </div>
    </div>
  )
}
