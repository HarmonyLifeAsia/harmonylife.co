'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { usePathname } from 'next/navigation'
import LanguageSwitcher from './LanguageSwitcher'
import { useDict, useLocale } from './LangProvider'
import { useConsultUrl } from '../_hooks/useConsultUrl'

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const dict = useDict()
  const consultUrl = useConsultUrl()
  const lang = useLocale()
  const pathname = usePathname()
  // Przezroczysty pasek tylko nad ciemnym hero (wideo lub zdjęcie ze scrimem); na jasnych stronach od razu pełne tło.
  const darkHero = /^\/(pl|en|de)(\/(projects\/[^/]+|membership|ubezpieczenia))?\/?$/.test(pathname ?? '')
  const solid = scrolled || !darkHero

  const navLinks: { label: string; href: string; highlight?: boolean }[] = [
    { label: dict.nav.projects, href: `/${lang}/#projects` },
    // { label: 'Membership', href: `/pl/membership`, highlight: true }, // ukryte na razie
    { label: dict.nav.guide, href: `/${lang}/guide` },
    // { label: dict.nav.partners, href: `/${lang}/partners` }, // ukryte 1.12.2026 (strona dostępna z linku)
    { label: dict.nav.about, href: `/${lang}/about` },
    { label: dict.nav.contact, href: `/${lang}/contact` },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (menuOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${solid ? 'bg-primary/95 backdrop-blur-md shadow-float' : 'bg-transparent'} ${scrolled ? 'py-3' : 'py-5'}`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href={`/${lang}`} className="flex items-center gap-3 cursor-pointer">
            <Image
              src="/images/logo/logo-mark.webp"
              alt="Harmony Life"
              width={56}
              height={40}
              priority
              unoptimized
              className="h-9 w-auto md:h-10"
            />
            <span className="flex flex-col leading-none">
              <span className={`font-serif text-xl tracking-wide ${solid ? 'text-ink' : 'text-onscrim'}`}>Harmony Life</span>
              <span className={`text-[10px] tracking-[0.25em] uppercase font-sans ${solid ? 'text-gold' : 'text-onscrim-gold'}`}>Koh Samui</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`hover:text-gold text-sm tracking-wide whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                  link.highlight
                    ? (solid ? 'text-gold' : 'text-onscrim-gold')
                    : (solid ? 'text-ink/80' : 'text-onscrim/80')
                }`}
              >
                {link.label}
              </Link>
            ))}
            <a
              href={consultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`border hover:bg-gold hover:text-scrim text-sm px-5 py-2 rounded-sm whitespace-nowrap transition-all duration-300 tracking-wider cursor-pointer ${solid ? 'border-gold/60 text-gold' : 'border-onscrim-gold/60 text-onscrim-gold'}`}
            >
              {dict.nav.bookConsultation}
            </a>
            <LanguageSwitcher />
          </nav>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden w-10 h-10 flex flex-col items-center justify-center gap-[5px] cursor-pointer z-50"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <motion.span animate={menuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }} transition={{ duration: 0.25 }} className={`block w-6 h-px ${solid ? 'bg-ink' : 'bg-onscrim'}`} />
            <motion.span animate={menuOpen ? { opacity: 0 } : { opacity: 1 }} transition={{ duration: 0.2 }} className={`block w-6 h-px ${solid ? 'bg-ink' : 'bg-onscrim'}`} />
            <motion.span animate={menuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }} transition={{ duration: 0.25 }} className={`block w-6 h-px ${solid ? 'bg-ink' : 'bg-onscrim'}`} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
            className="fixed inset-0 z-40 bg-primary flex flex-col items-center justify-center gap-8 lg:hidden"
          >
            {navLinks.map((link, i) => (
              <motion.div key={link.href} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
                <Link href={link.href} onClick={() => setMenuOpen(false)} className="font-serif text-3xl text-ink hover:text-gold transition-colors duration-200 cursor-pointer">
                  {link.label}
                </Link>
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <a href={consultUrl} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="border border-gold text-gold px-8 py-3 text-sm tracking-widest uppercase cursor-pointer">
                {dict.nav.bookConsultation}
              </a>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="flex items-center gap-4">
              <LanguageSwitcher />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
