import { useState } from 'react'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/ui/PageHero'
import { StatsBar } from '@/components/ui/StatsBar'
import { DONATE_STATS } from '@/lib/pageStats'
import { Button } from '@/components/ui/Button'
import { RiftDivider } from '@/components/ui/RiftDivider'
import { Reveal } from '@/components/ui/Reveal'
import { ContourPattern } from '@/components/ui/ContourPattern'
import { CardShine } from '@/components/ui/CardShine'
import { donorCommitment } from '@/data/organizationProfile'

const accountNumber = '014331344586300'
const swiftCode = 'AWINETAA'
const bankName = 'Awash Bank'
const recipientName = 'Care for Pastoralists Organization (CFPO)'

const givingHighlights = [
  {
    title: 'Fast direct transfer',
    description:
      'Use the Awash Bank account below so your gift arrives quickly with lower processing fees compared to third-party platforms.',
  },
  {
    title: 'Transparent reference',
    description:
      'Include your name or program reference on the transfer so we can acknowledge and track your support accurately.',
  },
  {
    title: 'Receipt on request',
    description:
      'Send a quick email after your transfer if you would like a donation confirmation or acknowledgement letter.',
  },
]

const howToGive = [
  'Use the Awash Bank account below to transfer the amount you choose.',
  'Add your name or a short reference so we can recognize your gift and follow up.',
  'Email us if you want a receipt or acknowledgement letter for your donation.',
]

const bankFields = [
  { key: 'bank', label: 'Bank', value: bankName, copyable: false, mono: false },
  { key: 'swift', label: 'SWIFT code', value: swiftCode, copyable: true, mono: true },
  { key: 'account', label: 'Account number', value: accountNumber, copyable: true, mono: true },
  { key: 'name', label: 'Account name', value: recipientName, copyable: false, mono: false },
] as const

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 12.5l5 5 10-11" />
    </svg>
  )
}

export function Donate() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  async function copyField(value: string, key: string) {
    if (!navigator.clipboard) return
    await navigator.clipboard.writeText(value)
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1600)
  }

  return (
    <>
      <PageHero
        eyebrow="Get Involved"
        title="Donate"
        description="Support our programs directly with a bank transfer to the Awash Bank account below — SWIFT AWINETAA for international transfers. Your contribution helps community-led work stay strong and sustainable."
      />
      <StatsBar stats={DONATE_STATS} />

      <Container className="py-16 grid gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <Reveal className="flex flex-col gap-8">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-display font-bold tracking-tight text-slate-900 sm:text-4xl">
              Give with clarity and purpose.
            </h2>
            <RiftDivider className="w-20 h-4" />
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-700">
              {donorCommitment.delivery} Direct bank support keeps administrative costs low and channels resources straight to community-led programs in food security, livelihoods, health, WASH, education, climate resilience, humanitarian response, and peace building.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {givingHighlights.map((item, i) => (
              <div
                key={item.title}
                className={`group relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-amber-300 hover:shadow-card-hover ${
                  i === 2 ? 'sm:col-span-2' : ''
                }`}
              >
                {/* Gradient accent that sweeps in on hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-amber-400 via-amber-500 to-forest-600 transition-transform duration-500 ease-smooth group-hover:scale-x-100"
                />
                <CardShine tone="card" />
                <span className="font-mono text-xs font-semibold tracking-[0.3em] text-amber-600">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="mt-3 text-base font-display font-bold text-slate-900">{item.title}</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 shadow-card">
            <p className="text-sm uppercase tracking-[0.32em] text-forest-700">How to give</p>
            <div className="mt-6 space-y-5">
              {howToGive.map((step, i) => (
                <div key={i} className="flex items-start gap-4">
                  <span className="mt-0.5 font-mono text-sm font-semibold text-amber-600">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="leading-8 text-slate-700">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="space-y-6">
            {/* Premium dark bank-transfer card */}
            <div className="relative overflow-hidden rounded-[2rem] bg-navy-950 p-7 text-mist-50 shadow-card sm:p-8">
              <ContourPattern className="absolute inset-0 h-full w-full" opacity={0.12} />
              <div
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-amber-500/15 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-amber-400">Bank details</p>
                  <h3 className="mt-2 text-2xl font-display font-bold">Awash Bank account transfer</h3>
                </div>
              </div>

              <div className="relative mt-8 grid gap-3">
                {bankFields.map((field) => (
                  <div
                    key={field.key}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-mist-50/10 bg-white/[0.04] px-5 py-4 backdrop-blur-sm transition-colors duration-300 hover:border-amber-400/40"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-mist-100/50">
                        {field.label}
                      </p>
                      <p className={`mt-1 truncate text-base font-semibold ${field.mono ? 'font-mono tracking-wide' : ''}`}>
                        {field.value}
                      </p>
                    </div>
                    {field.copyable && (
                      <button
                        type="button"
                        onClick={() => copyField(field.value, field.key)}
                        aria-label={`Copy ${field.label}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-mist-50/15 text-mist-100/70 transition-all duration-300 hover:border-amber-400/60 hover:text-amber-400"
                      >
                        {copiedKey === field.key ? <CheckIcon /> : <CopyIcon />}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="primary"
                className="relative mt-8 w-full"
                onClick={() => copyField(accountNumber, 'account')}
              >
                {copiedKey === 'account' ? 'Copied to clipboard' : 'Copy account number'}
              </Button>
              <p className="relative mt-4 text-sm leading-6 text-mist-100/60">
                After transfer, email us if you want a receipt or confirmation. Please do not share sensitive banking details in public messages.
              </p>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 shadow-card">
              <p className="text-sm uppercase tracking-[0.32em] text-forest-700">Commitment to donors</p>
              <div className="mt-6 space-y-5 text-slate-700">
                <p className="leading-8">
                  {donorCommitment.principlesIntro}
                </p>
                <p className="leading-8">
                  {donorCommitment.positioning}
                </p>
                <p className="leading-8 text-amber-700">
                  Use the Awash Bank account above — SWIFT {swiftCode} — to contribute safely and promptly today.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  )
}
