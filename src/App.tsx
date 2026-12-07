import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { en, ar } from './i18n.ts'
import { ArrowRight, ArrowUp, Check, CheckCircle, Clock, Globe, List, X } from '@phosphor-icons/react'

type Dict = typeof en
type Lang = 'en' | 'ar'
type Legal = 'privacy' | 'terms' | 'cookies' | null
type StageKey = 'new' | 'qualified' | 'proposal' | 'won'
type Row = { company: string; contact: string; stage: string; value: string; owner: string; next: string }

const SLUG = '013-crm-software'
const BRAND = 'dealdesk'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const STAGE_STYLE: Record<string, { bg: string; fg: string; dot: string }> = {
  new: { bg: '#eceee5', fg: '#3f4a42', dot: '#8a968c' },
  qualified: { bg: '#e3f0e6', fg: '#1f5138', dot: '#2f7d52' },
  proposal: { bg: '#fbeed7', fg: '#6b4a17', dot: '#c9762a' },
  won: { bg: '#d8f56b', fg: '#1b2410', dot: '#5f7a10' },
}

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-visible')
            io.disconnect()
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}

function Logo({ tone = 'ink' }: { tone?: 'ink' | 'paper' }) {
  return (
    <span className="flex items-baseline gap-2">
      <span className="relative -mb-0.5 inline-block h-2.5 w-2.5 rounded-[3px] bg-lime" aria-hidden="true" />
      <span
        className={`font-display text-[17px] font-semibold tracking-[-0.03em] ${tone === 'paper' ? 'text-paper' : 'text-ink'}`}
      >
        {BRAND}
      </span>
    </span>
  )
}

function Initials({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/)
  const letters = (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')
  return (
    <span
      aria-hidden="true"
      className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[10.5px] font-semibold text-ink"
    >
      {letters.toUpperCase()}
    </span>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return (localStorage.getItem(`lang-${SLUG}`) as Lang) || 'en'
    } catch {
      return 'en'
    }
  })
  const t: Dict = (lang === 'ar' ? ar : en) as unknown as Dict
  const rtl = lang === 'ar'

  const [menuOpen, setMenuOpen] = useState(false)
  const [filter, setFilter] = useState<'all' | StageKey>('all')
  const [yearly, setYearly] = useState(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [legal, setLegal] = useState<Legal>(null)
  const [cookie, setCookie] = useState<string | null>(() => {
    try {
      return localStorage.getItem(`cookie-${SLUG}`)
    } catch {
      return null
    }
  })

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.title = t.meta.title
    try {
      localStorage.setItem(`lang-${SLUG}`, lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang, rtl, t.meta.title])

  const navLinks = [
    { href: '#product', label: t.nav.product },
    { href: '#demo', label: t.nav.demo },
    { href: '#how', label: t.nav.how },
    { href: '#pricing', label: t.nav.pricing },
    { href: '#faq', label: t.nav.faq },
  ]

  const rows = t.board.rows as unknown as Row[]
  const tabs: { key: 'all' | StageKey; label: string }[] = [
    { key: 'all', label: t.board.tabs.all },
    { key: 'new', label: t.board.tabs.new },
    { key: 'qualified', label: t.board.tabs.qualified },
    { key: 'proposal', label: t.board.tabs.proposal },
    { key: 'won', label: t.board.tabs.won },
  ]
  const visible = filter === 'all' ? rows : rows.filter((r) => r.stage === filter)
  const stageLabel = (key: string) =>
    key === 'new'
      ? t.board.tabs.new
      : key === 'qualified'
        ? t.board.tabs.qualified
        : key === 'proposal'
          ? t.board.tabs.proposal
          : t.board.tabs.won

  const kpis = t.kpis.items as unknown as { value: string; label: string; note: string }[]
  const benefits = t.benefits.items as unknown as { title: string; text: string }[]
  const stats = t.band.stats as unknown as { value: string; label: string }[]
  const steps = t.how.steps as unknown as { title: string; text: string }[]
  const tiers = t.pricing.tiers as unknown as {
    name: string
    desc: string
    priceM: string
    priceY: string
    period: string
    features: string[]
    cta: string
  }[]
  const faqs = t.faq.items as unknown as { q: string; a: string }[]

  const titleWords = t.hero.title.trim().split(' ')
  const titleHead = titleWords.slice(0, -1).join(' ')
  const titleLast = titleWords[titleWords.length - 1]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: { name?: string; email?: string } = {}
    if (!name.trim()) next.name = t.form.errorName
    if (!EMAIL_RE.test(email.trim())) next.email = t.form.errorEmail
    setErrors(next)
    if (Object.keys(next).length === 0) setSubmitted(true)
  }

  const setCookieChoice = (v: string) => {
    try {
      localStorage.setItem(`cookie-${SLUG}`, v)
    } catch {
      /* storage unavailable */
    }
    setCookie(v)
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper"
      >
        {t.nav.skip}
      </a>

      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-6 px-5">
          <a href="#top" aria-label={BRAND}>
            <Logo />
          </a>
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-[13.5px] font-medium text-mute transition-colors duration-200 hover:text-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              aria-label={t.nav.language}
              className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-[12px] font-medium text-mute transition-colors duration-200 hover:border-ink hover:text-ink"
            >
              <Globe size={13} aria-hidden="true" />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <span className="hidden sm:block">
              <a href="#trial" className="btn btn-lime !px-4 !py-2 text-[13px]">
                {t.nav.cta}
              </a>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              className="grid h-8 w-8 place-items-center rounded-full border border-line md:hidden"
            >
              {menuOpen ? <X size={16} aria-hidden="true" /> : <List size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile" className="border-t border-line px-5 py-3 md:hidden">
            <div className="flex flex-col">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-line/70 py-3 text-[14px] text-mute"
                >
                  {l.label}
                </a>
              ))}
              <a href="#trial" onClick={() => setMenuOpen(false)} className="btn btn-lime mt-3">
                {t.nav.cta}
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section id="top" className="px-5 pt-16 pb-10 sm:pt-24">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="mx-auto max-w-[840px] text-center">
              <span className="chip">
                <span className="dot bg-lime" aria-hidden="true" />
                {t.hero.badge}
              </span>
              <h1 className="display mx-auto mt-6 max-w-[20ch]">
                {titleHead} <span className="mark">{titleLast}</span>
              </h1>
              <p className="lead mx-auto mt-6 max-w-[56ch]">{t.hero.subtitle}</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a href="#trial" className="btn btn-ink">
                  {t.hero.cta}
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </a>
                <a href="#demo" className="btn btn-ghost">
                  {t.hero.secondary}
                </a>
              </div>
              <p className="label mt-5 !text-[0.68rem] !normal-case tracking-normal">{t.hero.proof}</p>
            </Reveal>

            {/* KPI strip */}
            <Reveal className="mt-12">
              <div className="grid overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-3">
                {kpis.map((k, i) => (
                  <div
                    key={k.label}
                    className={`px-6 py-5 ${i > 0 ? 'border-t border-line sm:border-s sm:border-t-0' : ''}`}
                  >
                    <p className="font-display text-[1.7rem] font-semibold tracking-[-0.03em] tabular">{k.value}</p>
                    <p className="mt-1 text-[12.5px] font-medium text-ink">{k.label}</p>
                    <p className="mt-0.5 text-[11.5px] text-mute">{k.note}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Board ---------- */}
        <section id="demo" className="scroll-mt-20 px-5 py-14 sm:py-20">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[52ch]">
                <p className="label">{t.board.eyebrow}</p>
                <h2 className="h-section mt-3">{t.board.title}</h2>
                <p className="lead mt-3">{t.board.subtitle}</p>
              </div>
              <span className="chip shrink-0">{t.misc.demo}</span>
            </Reveal>

            <Reveal className="mt-8">
              <div className="card overflow-hidden">
                <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-3 py-2.5">
                  {tabs.map((tab) => {
                    const active = filter === tab.key
                    const count =
                      tab.key === 'all' ? rows.length : rows.filter((r) => r.stage === tab.key).length
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setFilter(tab.key)}
                        aria-pressed={active}
                        className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-200 ${
                          active ? 'bg-ink text-paper' : 'text-mute hover:text-ink'
                        }`}
                      >
                        {tab.label}
                        <span className={`ms-1.5 text-[11px] tabular ${active ? 'text-paper/60' : 'text-mute/60'}`}>{count}</span>
                      </button>
                    )
                  })}
                </div>

                {/* table head */}
                <div className="hidden grid-cols-[1.7fr_1fr_0.8fr_0.7fr_1.4fr] gap-4 border-b border-line bg-paper/60 px-5 py-2.5 md:grid">
                  {[t.board.columns.company, t.board.columns.stage, t.board.columns.value, t.board.columns.owner, t.board.columns.next].map(
                    (h, i) => (
                      <p key={h} className={`label !text-[0.62rem] ${i === 2 ? 'text-end' : ''}`}>
                        {h}
                      </p>
                    ),
                  )}
                </div>

                {visible.length === 0 ? (
                  <p className="px-5 py-10 text-center text-[13.5px] text-mute">{t.board.empty}</p>
                ) : (
                  <ul>
                    {visible.map((row) => {
                      const style = STAGE_STYLE[row.stage] ?? STAGE_STYLE.new
                      return (
                        <li
                          key={row.company}
                          className="deal-row grid gap-3 border-b border-line px-5 py-3.5 last:border-0 md:grid-cols-[1.7fr_1fr_0.8fr_0.7fr_1.4fr] md:items-center md:gap-4"
                        >
                          <div className="flex items-center gap-2.5">
                            <Initials name={row.contact} />
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-semibold leading-tight">{row.company}</p>
                              <p className="truncate text-[11.5px] text-mute">{row.contact}</p>
                            </div>
                          </div>
                          <div>
                            <span className="stage-pill" style={{ background: style.bg, color: style.fg }}>
                              <span className="dot" style={{ background: style.dot }} aria-hidden="true" />
                              {stageLabel(row.stage)}
                            </span>
                          </div>
                          <p className="tabular text-[13px] font-medium md:text-end">{row.value}</p>
                          <p className="text-[12.5px] text-mute">{row.owner}</p>
                          <p className="flex items-center gap-1.5 text-[12.5px] text-ink">
                            <Clock size={13} className="shrink-0 text-mute" aria-hidden="true" />
                            {row.next}
                          </p>
                        </li>
                      )
                    })}
                  </ul>
                )}
                <p className="border-t border-line bg-paper/60 px-5 py-2.5 text-[11.5px] text-mute">{t.board.caption}</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Benefits ---------- */}
        <section id="product" className="scroll-mt-20 border-t border-line px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[54ch]">
              <p className="label">{t.benefits.eyebrow}</p>
              <h2 className="h-section mt-3">{t.benefits.title}</h2>
              <p className="lead mt-3">{t.benefits.subtitle}</p>
            </Reveal>
            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {benefits.map((b, i) => (
                <Reveal key={b.title}>
                  <article className="flex gap-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-lime font-mono text-[12px] font-medium text-ink">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="h-card">{b.title}</h3>
                      <p className="body-text mt-1.5">{b.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Dark band ---------- */}
        <section className="bg-deep px-5 py-16 text-paper sm:py-20">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[60ch]">
              <p className="label !text-lime">{t.band.eyebrow}</p>
              <h2 className="h-section mt-3 !text-paper">{t.band.title}</h2>
            </Reveal>
            <div className="mt-10 grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-3">
              {stats.map((s) => (
                <Reveal key={s.label}>
                  <div>
                    <p className="font-display text-[2.6rem] font-semibold leading-none tracking-[-0.04em] text-lime tabular">
                      {s.value}
                    </p>
                    <p className="mt-2 max-w-[24ch] text-[13px] text-paper/70">{s.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="mt-8 text-[11.5px] text-paper/40">{t.band.note}</p>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" className="scroll-mt-20 px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[48ch]">
                <p className="label">{t.how.eyebrow}</p>
                <h2 className="h-section mt-3">{t.how.title}</h2>
                <p className="lead mt-3">{t.how.subtitle}</p>
              </div>
            </Reveal>
            <Reveal className="mt-8">
              <div className="relative overflow-hidden rounded-2xl border border-line">
                <img
                  src="/photos/how.jpg"
                  alt={t.how.photoAlt}
                  className="h-[240px] w-full object-cover sm:h-[320px]"
                  loading="lazy"
                />
              </div>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((s, i) => (
                <Reveal key={s.title}>
                  <article className="h-full rounded-2xl border border-line bg-white p-6">
                    <p className="font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-ink/25 tabular">
                      {String(i + 1).padStart(2, '0')}
                    </p>
                    <h3 className="h-card mt-4">{s.title}</h3>
                    <p className="body-text mt-2">{s.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Customer ---------- */}
        <section className="px-5 pb-16 sm:pb-24">
          <div className="mx-auto max-w-[1180px]">
            <Reveal>
              <div className="grid gap-8 rounded-2xl bg-lime p-7 sm:p-10 lg:grid-cols-[1fr_0.42fr] lg:items-center">
                <div>
                  <p className="label !text-ink/50">{t.social.eyebrow}</p>
                  <h2 className="h-section mt-3 !text-ink">{t.social.title}</h2>
                  <blockquote className="mt-5 max-w-[60ch] font-display text-[1.15rem] leading-[1.5] tracking-[-0.01em] text-ink/90 sm:text-[1.3rem]">
                    “{t.social.quote}”
                  </blockquote>
                </div>
                <div className="flex items-center gap-3 border-t border-ink/15 pt-5 lg:border-s lg:border-t-0 lg:ps-6 lg:pt-0">
                  <img
                    src={`/photos/${t.social.avatar}`}
                    alt={t.social.avatarAlt}
                    className="h-14 w-14 rounded-full object-cover"
                    loading="lazy"
                  />
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink">{t.social.name}</p>
                    <p className="text-[12px] text-ink/60">{t.social.role}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Pricing ---------- */}
        <section id="pricing" className="scroll-mt-20 border-t border-line px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[48ch]">
                <p className="label">{t.pricing.eyebrow}</p>
                <h2 className="h-section mt-3">{t.pricing.title}</h2>
                <p className="lead mt-3">{t.pricing.subtitle}</p>
              </div>
              <div className="inline-flex items-center gap-0.5 rounded-full border border-line bg-white p-1" role="group" aria-label="Billing">
                <button
                  type="button"
                  onClick={() => setYearly(false)}
                  aria-pressed={!yearly}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${!yearly ? 'bg-ink text-paper' : 'text-mute'}`}
                >
                  {t.pricing.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => setYearly(true)}
                  aria-pressed={yearly}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${yearly ? 'bg-ink text-paper' : 'text-mute'}`}
                >
                  {t.pricing.yearly} · {t.pricing.save}
                </button>
              </div>
            </Reveal>

            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {tiers.map((tier, i) => {
                const featured = i === 1
                return (
                  <Reveal key={tier.name}>
                    <article
                      className={`flex h-full flex-col rounded-2xl border p-6 ${
                        featured ? 'border-ink bg-ink text-paper' : 'border-line bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em]">{tier.name}</h3>
                        {featured && (
                          <span className="rounded-full bg-lime px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink">
                            {t.pricing.popular}
                          </span>
                        )}
                      </div>
                      <p className={`mt-1.5 text-[12.5px] ${featured ? 'text-paper/60' : 'text-mute'}`}>{tier.desc}</p>
                      <p className="mt-5 flex items-baseline gap-1.5">
                        <span className="font-display text-[2.1rem] font-semibold leading-none tracking-[-0.04em] tabular">
                          {yearly ? tier.priceY : tier.priceM}
                        </span>
                        <span className={`text-[11.5px] ${featured ? 'text-paper/60' : 'text-mute'}`}>{tier.period}</span>
                      </p>
                      <ul className={`mt-5 flex-1 space-y-2 border-t pt-4 ${featured ? 'border-white/15' : 'border-line'}`}>
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <Check
                              size={13}
                              weight="bold"
                              className={`mt-1 shrink-0 ${featured ? 'text-lime' : 'text-ink/40'}`}
                              aria-hidden="true"
                            />
                            <span className={`text-[12.8px] leading-snug ${featured ? 'text-paper/80' : 'text-mute'}`}>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <a href="#trial" className={`btn mt-6 w-full ${featured ? 'btn-lime' : 'btn-ghost'}`}>
                        {tier.cta}
                      </a>
                    </article>
                  </Reveal>
                )
              })}
            </div>
            <p className="mt-4 text-[11.5px] text-mute">{t.pricing.note}</p>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-20 border-t border-line px-5 py-16 sm:py-24">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <Reveal>
              <div className="lg:sticky lg:top-24">
                <p className="label">{t.faq.eyebrow}</p>
                <h2 className="h-section mt-3 max-w-[18ch]">{t.faq.title}</h2>
              </div>
            </Reveal>
            <Reveal>
              <div className="border-t border-line">
                {faqs.map((item, i) => {
                  const open = faqOpen === i
                  return (
                    <div key={item.q} className="border-b border-line">
                      <button
                        type="button"
                        onClick={() => setFaqOpen(open ? null : i)}
                        aria-expanded={open}
                        aria-controls={`faq-${i}`}
                        className="flex w-full items-start justify-between gap-6 py-4 text-start"
                      >
                        <span className="text-[14.5px] font-medium">{item.q}</span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-[15px] leading-none text-mute transition-transform duration-300 ${
                            open ? 'rotate-45 border-ink text-ink' : ''
                          }`}
                        >
                          +
                        </span>
                      </button>
                      {open && (
                        <p id={`faq-${i}`} className="body-text pb-5 pe-10">
                          {item.a}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Final ---------- */}
        <section id="trial" className="scroll-mt-20 px-5 pb-16">
          <div className="mx-auto max-w-[1180px]">
            <Reveal>
              <div className="relative overflow-hidden rounded-2xl bg-deep px-6 py-10 text-paper sm:px-10 sm:py-14">
                <img
                  src="/photos/cta.jpg"
                  alt={t.final.photoAlt}
                  className="absolute inset-0 h-full w-full object-cover opacity-25"
                  loading="lazy"
                />
                <div className="relative grid gap-9 lg:grid-cols-[1fr_0.85fr] lg:items-center">
                  <div>
                    <h2 className="h-section max-w-[22ch] !text-paper">{t.final.title}</h2>
                    <p className="mt-4 max-w-[44ch] text-[14.5px] leading-relaxed text-paper/70">{t.final.text}</p>
                    <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-lime">{t.final.note}</p>
                  </div>
                  <div className="rounded-xl bg-paper p-5 text-ink">
                    {submitted ? (
                      <p role="status" className="flex items-center gap-2 text-[14px] font-medium">
                        <CheckCircle size={18} weight="fill" className="text-ink" aria-hidden="true" /> {t.form.success}
                      </p>
                    ) : (
                      <form onSubmit={submit} noValidate>
                        <label htmlFor="f-name" className="label !text-[0.6rem]">
                          {t.form.name}
                        </label>
                        <input
                          id="f-name"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value)
                            setErrors((p) => ({ ...p, name: undefined }))
                          }}
                          placeholder={t.form.namePlaceholder}
                          aria-invalid={!!errors.name}
                          className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2 text-[13.5px] text-ink outline-none focus:border-ink"
                        />
                        {errors.name && <p className="mt-1 text-[11.5px] text-[#a33a2a]">{errors.name}</p>}
                        <label htmlFor="f-email" className="label mt-3 block !text-[0.6rem]">
                          {t.form.email}
                        </label>
                        <input
                          id="f-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            setErrors((p) => ({ ...p, email: undefined }))
                          }}
                          placeholder={t.form.emailPlaceholder}
                          aria-invalid={!!errors.email}
                          className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2 text-[13.5px] text-ink outline-none focus:border-ink"
                        />
                        {errors.email && <p className="mt-1 text-[11.5px] text-[#a33a2a]">{errors.email}</p>}
                        <button type="submit" className="btn btn-lime mt-4 w-full">
                          {t.form.submit}
                          <ArrowRight size={14} weight="bold" aria-hidden="true" />
                        </button>
                        <p className="mt-2 text-[11px] text-mute">{t.form.privacyNote}</p>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-line px-5 py-10">
        <div className="mx-auto max-w-[1180px]">
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
            <div className="max-w-[34ch]">
              <Logo />
              <p className="body-text mt-3">{t.footer.tagline}</p>
            </div>
            <div className="flex gap-12">
              <div>
                <p className="label !text-[0.6rem]">{t.footer.product}</p>
                <ul className="mt-2.5 space-y-1.5">
                  {navLinks.slice(0, 3).map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="text-[13px] text-mute transition-colors hover:text-ink">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="label !text-[0.6rem]">{t.footer.company}</p>
                <ul className="mt-2.5 space-y-1.5">
                  {(['privacy', 'terms', 'cookies'] as const).map((k) => (
                    <li key={k}>
                      <button
                        type="button"
                        onClick={() => setLegal(k)}
                        className="text-[13px] text-mute transition-colors hover:text-ink"
                      >
                        {t.footer[k]}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-[11.5px] text-mute">{t.footer.rights}</p>
            <a href="#top" className="flex items-center gap-1.5 text-[12px] text-mute transition-colors hover:text-ink">
              <ArrowUp size={13} aria-hidden="true" /> {t.misc.backTop}
            </a>
          </div>
        </div>
      </footer>

      {/* ---------- Cookie ---------- */}
      {cookie === null && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-[520px] flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-xl sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-[12.5px] leading-relaxed text-mute">{t.cookie.text}</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setCookieChoice('accepted')} className="btn btn-ink !px-3.5 !py-1.5 text-[12px]">
              {t.cookie.accept}
            </button>
            <button type="button" onClick={() => setCookieChoice('declined')} className="btn btn-ghost !px-3.5 !py-1.5 text-[12px]">
              {t.cookie.decline}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Legal ---------- */}
      {legal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
          onClick={() => setLegal(null)}
        >
          <div className="w-full max-w-[460px] rounded-xl border border-line bg-paper p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="h-card">{t.footer[legal]}</h2>
              <button type="button" onClick={() => setLegal(null)} aria-label={t.nav.close} className="text-mute hover:text-ink">
                <X size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <p className="body-text mt-3">
              {legal === 'privacy' ? t.footer.privacyText : legal === 'terms' ? t.footer.termsText : t.footer.cookiesText}
            </p>
            <button type="button" onClick={() => setLegal(null)} className="btn btn-ghost mt-5 w-full">
              {t.nav.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
