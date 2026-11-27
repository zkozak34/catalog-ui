export function SectionHeading({ eyebrow, title, text, className = "" }: { eyebrow?: string; title: string; text?: string; className?: string }) {
  return (
    <div className={`max-w-2xl ${className}`}>
      {eyebrow && <p className="eyebrow mb-3 flex items-center gap-2"><span className="inline-block h-px w-6 bg-primary" />{eyebrow}</p>}
      <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">{title}</h2>
      {text && <p className="mt-3 text-base leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="bg-grid border-b">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="eyebrow mb-4 flex items-center gap-2"><span className="inline-block h-px w-6 bg-primary" />{eyebrow}</p>
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{text}</p>}
      </div>
    </section>
  );
}
