export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description?: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs tracking-[0.3em] text-accent">{eyebrow}</p>
        <h1 className="text-balance text-3xl font-black tracking-tight md:text-4xl">{title}</h1>
        {description && <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {children}
    </header>
  )
}
