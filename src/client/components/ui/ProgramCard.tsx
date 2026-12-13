import { Link } from 'react-router-dom'
import type { Program } from '@/types'
import { Icon } from './Icon'
import { RiftDivider } from './RiftDivider'
import { CardShine } from './CardShine'

export function ProgramCard({ program }: { program: Program }) {
  return (
    <Link
      to={`/our-work/${program.slug}`}
      className="group relative flex flex-col bg-white border border-slate-900/8 rounded-xl overflow-hidden shadow-card hover-lift hover:border-forest-600/25"
    >
      <CardShine tone="card" />
      <RiftDivider className="w-full h-2 shrink-0" color="#0B6E4F" />
      <div className="p-6 flex flex-col gap-3 flex-1">
        <div className="w-11 h-11 rounded-full bg-forest-100 text-forest-600 flex items-center justify-center">
          <Icon name={program.icon} className="w-5 h-5" />
        </div>
        <h3 className="text-[1.32rem] font-display font-bold tracking-tight leading-snug text-slate-900 group-hover:text-forest-600 transition-colors">
          {program.title}
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed flex-1">{program.summary}</p>
        <span className="text-sm font-mono uppercase tracking-wide text-forest-600 mt-2 inline-flex items-center gap-1">
          Learn more <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  )
}
