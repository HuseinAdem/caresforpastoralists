import type { ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/types'

type TierTone = 'governance' | 'oversight' | 'executive' | 'program' | 'operations' | 'support'

const toneStyles: Record<TierTone, { card: string; badge: string; iconWrap: string; accent: string }> = {
  governance: {
    card: 'border-amber-500/30 bg-gradient-to-b from-white to-amber-100/25',
    badge: 'bg-amber-100 text-amber-800',
    iconWrap: 'bg-amber-100 text-amber-700',
    accent: 'bg-amber-500',
  },
  oversight: {
    card: 'border-royal-600/25 bg-gradient-to-b from-white to-royal-100/30',
    badge: 'bg-royal-100 text-royal-700',
    iconWrap: 'bg-royal-100 text-royal-700',
    accent: 'bg-royal-600',
  },
  executive: {
    card: 'border-navy-800/20 bg-gradient-to-b from-white to-mist-100/80',
    badge: 'bg-navy-900 text-mist-50',
    iconWrap: 'bg-navy-900 text-amber-400',
    accent: 'bg-navy-900',
  },
  program: {
    card: 'border-forest-600/25 bg-gradient-to-b from-white to-forest-100/30',
    badge: 'bg-forest-100 text-forest-700',
    iconWrap: 'bg-forest-100 text-forest-700',
    accent: 'bg-forest-600',
  },
  operations: {
    card: 'border-slate-900/12 bg-white',
    badge: 'bg-mist-200 text-slate-700',
    iconWrap: 'bg-mist-100 text-navy-900',
    accent: 'bg-navy-700',
  },
  support: {
    card: 'border-slate-900/10 bg-mist-50',
    badge: 'bg-slate-200/80 text-slate-700',
    iconWrap: 'bg-white text-forest-700 border border-slate-200',
    accent: 'bg-forest-500',
  },
}

function OrgNodeCard({
  title,
  roleTag,
  icon,
  tone,
  subtitle,
  compact = false,
}: {
  title: string
  roleTag: string
  icon: IconName
  tone: TierTone
  subtitle?: string
  compact?: boolean
}) {
  const s = toneStyles[tone]
  return (
    <div
      className={`group relative w-full overflow-hidden rounded-2xl border text-center shadow-card transition-all duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-card-hover ${s.card} ${
        compact ? 'px-3.5 py-3.5' : 'px-4 py-4'
      }`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} aria-hidden="true" />
      <div className="flex flex-col items-center">
        <div
          className={`flex items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-105 ${s.iconWrap} ${
            compact ? 'h-9 w-9' : 'h-11 w-11'
          }`}
        >
          <Icon name={icon} className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
        </div>
        <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${s.badge}`}>
          {roleTag}
        </span>
        <h4 className={`mt-1.5 font-display font-bold text-slate-900 leading-snug ${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'}`}>
          {title}
        </h4>
        {subtitle && (
          <p className="mt-1 text-[11px] text-slate-500 leading-snug">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

function VerticalArrow({ heightClass = 'h-7' }: { heightClass?: string }) {
  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <div className={`w-px bg-forest-600/50 ${heightClass}`} />
      <svg viewBox="0 0 12 8" className="h-2 w-3 -mt-0.5 text-forest-600/75" fill="currentColor">
        <path d="M6 8 0 0h12L6 8Z" />
      </svg>
    </div>
  )
}

function SplitRail({ children, colsClass }: { children: ReactNode; colsClass: string }) {
  return (
    <div className="relative w-full pt-5">
      {/* Desktop horizontal connector */}
      <div className="pointer-events-none absolute left-[16%] right-[16%] top-0 hidden md:block h-px bg-gradient-to-r from-forest-600/40 via-amber-500/70 to-forest-600/40" aria-hidden="true" />
      <div className={`grid gap-5 ${colsClass}`}>{children}</div>
    </div>
  )
}

export function OrganizationChart() {
  return (
    <div className="rounded-2xl border border-slate-900/10 bg-gradient-to-b from-mist-100/80 to-mist-50 p-6 md:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-950 text-amber-400 shadow-sm">
            <Icon name="governance" className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-slate-900">Structure of the Organization</h2>
            <p className="text-sm text-slate-600">
              Governance, independent audit oversight, executive leadership, and field delivery units.
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-forest-600/20 bg-forest-100/70 px-3 py-1 font-mono text-[11px] font-semibold text-forest-700">
          <span className="h-1.5 w-1.5 rounded-full bg-forest-600" aria-hidden="true" />
          Proclamation No. 1113/2019
        </span>
      </div>

      {/* Hierarchy Tree */}
      <div className="mt-8 flex flex-col items-center">
        {/* Level 1: Board of Directors */}
        <div className="w-full max-w-xs">
          <OrgNodeCard
            title="Board of Directors"
            roleTag="Governance"
            icon="governance"
            tone="governance"
            subtitle="Strategic oversight & policy direction"
          />
        </div>

        {/* Stem from Board down to Executive Director & Auditors */}
        <div className="h-6 w-px bg-forest-600/50 hidden md:block" aria-hidden="true" />

        {/* Level 2: Executive Director + Auditors */}
        <div className="relative w-full max-w-3xl pt-5 md:pt-0">
          <div className="pointer-events-none absolute left-1/4 right-1/4 top-0 hidden md:block h-px bg-gradient-to-r from-forest-600/60 via-amber-500/80 to-royal-600/60" aria-hidden="true" />
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_0.85fr] gap-6 items-start">
            {/* Left Main Branch: Executive Director -> Program Manager -> Operational Units */}
            <div className="flex flex-col items-center">
              <div className="hidden md:flex">
                <VerticalArrow heightClass="h-6" />
              </div>
              <div className="w-full max-w-xs">
                <OrgNodeCard
                  title="Executive Director"
                  roleTag="Executive"
                  icon="leadership"
                  tone="executive"
                  subtitle="Institutional management & partnerships"
                />
              </div>
              <VerticalArrow heightClass="h-6" />
              <div className="w-full max-w-xs">
                <OrgNodeCard
                  title="Program Manager"
                  roleTag="Program Leadership"
                  icon="education"
                  tone="program"
                  subtitle="Integrated multi-sector coordination"
                />
              </div>
            </div>

            {/* Right Oversight Branch: Independent Auditors */}
            <div className="flex flex-col items-center">
              <div className="hidden md:flex">
                <VerticalArrow heightClass="h-6" />
              </div>
              <div className="w-full max-w-xs">
                <OrgNodeCard
                  title="Auditors"
                  roleTag="Independent Oversight"
                  icon="operations"
                  tone="oversight"
                  subtitle="Reports directly to Board of Directors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stem from Program/Executive tier to Operational Units */}
        <div className="h-6 w-px bg-forest-600/50 hidden md:block mt-1" aria-hidden="true" />

        {/* Level 4: Project Manager | Admin & Finance Head | Secretary Cashier */}
        <SplitRail colsClass="grid-cols-1 md:grid-cols-[1.35fr_1.1fr_0.8fr]">
          {/* Branch 1: Project Manager -> Project Officer & M & E Officer */}
          <div className="relative flex flex-col items-center md:pt-5">
            <div className="pointer-events-none absolute left-1/2 top-0 hidden md:flex -translate-x-1/2 flex-col items-center" aria-hidden="true">
              <div className="h-4 w-px bg-forest-600/50" />
              <svg viewBox="0 0 12 8" className="h-2 w-3 -mt-0.5 text-forest-600/75" fill="currentColor">
                <path d="M6 8 0 0h12L6 8Z" />
              </svg>
            </div>

            <div className="w-full max-w-xs">
              <OrgNodeCard
                title="Project Manager"
                roleTag="Delivery"
                icon="community"
                tone="program"
              />
            </div>

            <div className="h-5 w-px bg-forest-600/50 hidden sm:block" aria-hidden="true" />

            <div className="relative w-full pt-4 sm:pt-0">
              <div className="pointer-events-none absolute left-1/4 right-1/4 top-0 hidden sm:block h-px bg-gradient-to-r from-forest-600/50 via-amber-500/70 to-forest-600/50" aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col items-center">
                  <div className="hidden sm:flex">
                    <VerticalArrow heightClass="h-5" />
                  </div>
                  <OrgNodeCard
                    title="Project Officer"
                    roleTag="Field"
                    icon="livelihoods"
                    tone="support"
                    compact
                  />
                </div>
                <div className="flex flex-col items-center">
                  <div className="hidden sm:flex">
                    <VerticalArrow heightClass="h-5" />
                  </div>
                  <OrgNodeCard
                    title="M & E Officer"
                    roleTag="MEAL"
                    icon="health"
                    tone="support"
                    compact
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Branch 2: Admin & Finance Head -> Accountants, Guards, Drivers, Messengers & Cleaners */}
          <div className="relative flex flex-col items-center md:pt-5">
            <div className="pointer-events-none absolute left-1/2 top-0 hidden md:flex -translate-x-1/2 flex-col items-center" aria-hidden="true">
              <div className="h-4 w-px bg-forest-600/50" />
              <svg viewBox="0 0 12 8" className="h-2 w-3 -mt-0.5 text-forest-600/75" fill="currentColor">
                <path d="M6 8 0 0h12L6 8Z" />
              </svg>
            </div>

            <div className="w-full max-w-xs">
              <OrgNodeCard
                title="Admin & Finance Head"
                roleTag="Finance & Admin"
                icon="operations"
                tone="operations"
              />
            </div>

            <VerticalArrow heightClass="h-5" />

            <div className="w-full max-w-xs">
              <OrgNodeCard
                title="Accountants, Guards, Drivers and Messengers & Cleaners"
                roleTag="Support Team"
                icon="community"
                tone="support"
                compact
              />
            </div>
          </div>

          {/* Branch 3: Secretary Cashier */}
          <div className="relative flex flex-col items-center md:pt-5">
            <div className="pointer-events-none absolute left-1/2 top-0 hidden md:flex -translate-x-1/2 flex-col items-center" aria-hidden="true">
              <div className="h-4 w-px bg-forest-600/50" />
              <svg viewBox="0 0 12 8" className="h-2 w-3 -mt-0.5 text-forest-600/75" fill="currentColor">
                <path d="M6 8 0 0h12L6 8Z" />
              </svg>
            </div>

            <div className="w-full max-w-xs">
              <OrgNodeCard
                title="Secretary Cashier"
                roleTag="Treasury & Office"
                icon="livelihoods"
                tone="operations"
                subtitle="Cash handling & administrative support"
              />
            </div>
          </div>
        </SplitRail>
      </div>
    </div>
  )
}
