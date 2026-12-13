import { Container } from './Container'
import { Reveal } from './Reveal'
import { RiftDivider } from './RiftDivider'
import { StatBlock } from './StatBlock'
import type { Stat } from '@/types'

/**
 * Shared stats strip rendered directly beneath every page hero — navy band
 * with amber figures, vertical rift dividers, and staggered reveals. Pass a
 * page-appropriate set of stats; renders nothing when empty.
 */
export function StatsBar({ stats }: { stats: Stat[] }) {
  if (stats.length === 0) return null

  return (
    <section className="bg-navy-900 py-8 md:py-9 border-t border-mist-50/10">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} index={i} className="flex items-center gap-4">
              <>
                {i !== 0 && <RiftDivider orientation="vertical" className="hidden md:block w-3 h-14 -ml-2" color="#2C5079" />}
                <StatBlock stat={stat} />
              </>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
