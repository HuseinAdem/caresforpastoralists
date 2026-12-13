import type { Stat } from '@/types'

export function StatBlock({ stat }: { stat: Stat }) {
  return (
    <div className="flex flex-col gap-1 px-2">
      <span className="font-mono text-3xl md:text-4xl text-amber-400 font-medium">{stat.value}</span>
      <span className="text-xs md:text-sm text-mist-100/80 uppercase tracking-wide">{stat.label}</span>
    </div>
  )
}
