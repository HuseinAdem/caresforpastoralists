import { RiftDivider } from './RiftDivider'

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
  light?: boolean
}

export function SectionHeading({ eyebrow, title, description, align = 'left', light = false }: SectionHeadingProps) {
  const alignClass = align === 'center' ? 'text-center items-center mx-auto' : 'text-left items-start'

  return (
    <div className={`flex flex-col gap-4 max-w-2xl ${alignClass}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className={`text-3xl md:text-4xl font-bold leading-tight tracking-tight ${light ? 'text-mist-50' : 'text-slate-900'}`}>
        {title}
      </h2>
      <RiftDivider className="w-16 h-4" color={light ? '#F4A300' : '#0B6E4F'} />
      {description && (
        <p className={`text-base leading-relaxed ${light ? 'text-mist-100/85' : 'text-slate-700'}`}>{description}</p>
      )}
    </div>
  )
}
