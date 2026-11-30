import { PlayingCard } from '@/components/game/PlayingCard'
import type { CardShowcaseRow as ShowcaseRowData } from './card-lab-showcase'

export function CardShowcaseRow({ row }: { readonly row: ShowcaseRowData }) {
  return (
    <article className="flex flex-col gap-5 border-t border-border py-8 first:border-t-0 first:pt-2 last:pb-2">
      <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-mono text-xs tracking-[0.22em] text-muted-foreground">
          {row.index}
        </span>
        <h3 className="text-base font-semibold tracking-tight">{row.name}</h3>
        <p className="w-full text-xs leading-relaxed text-muted-foreground sm:w-auto">
          {row.description}
        </p>
      </header>

      <div className="flex flex-wrap items-start gap-6">
        {row.items.map((item) => (
          <div key={item.id} className="flex w-36 flex-col items-center gap-2.5">
            <PlayingCard id={item.id} face={item.face} size="lg" defaultFaceUp inspectable />
            <span className="text-center text-[11px] leading-tight text-muted-foreground">
              {item.caption}
            </span>
          </div>
        ))}
      </div>
    </article>
  )
}