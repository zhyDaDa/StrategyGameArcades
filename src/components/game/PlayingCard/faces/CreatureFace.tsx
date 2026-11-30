import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_SURFACE,
  type CardCreatureFace,
} from '../playing-card'

export function CreatureFace({ face }: { readonly face: CardCreatureFace }) {
  const tone = face.tone ?? 'ink'

  return (
    <div className="absolute inset-0 bg-[var(--card-face)] text-[var(--text-primary)]">
      <div className="absolute inset-[3%] rounded-[3%] border border-[color-mix(in_srgb,currentColor_28%,transparent)]" />

      <div
        className={cn(
          'absolute top-[4.5%] left-1/2 w-[86%] -translate-x-1/2 -rotate-[1.5deg] py-[2.4%] text-center text-[8.5cqw] leading-none font-bold tracking-[0.1em] text-[var(--text-inverse)] shadow-[0_0.5cqw_0_rgba(0,0,0,0.22)]',
          CARD_TONE_SURFACE[tone],
        )}
      >
        {face.title}
      </div>

      <div className="absolute inset-x-[8%] top-[20%] h-[42%] overflow-hidden rounded-[2.5%] border border-[color-mix(in_srgb,currentColor_40%,transparent)] bg-[#2b2f2a]">
        <div className="absolute inset-0 flex items-center justify-center">
          {face.art ?? (
            <span
              aria-hidden="true"
              className="font-serif text-[34cqw] leading-none text-[var(--card-creature-sigil)] opacity-75"
            >
              {face.title.slice(0, 1)}
            </span>
          )}
        </div>
        <span
          aria-hidden="true"
          className="absolute top-[4%] left-[4%] size-[5cqw] border-t border-l border-[var(--card-creature-sigil)] opacity-45"
        />
        <span
          aria-hidden="true"
          className="absolute right-[4%] bottom-[4%] size-[5cqw] border-r border-b border-[var(--card-creature-sigil)] opacity-45"
        />
      </div>

      <p className="absolute inset-x-0 top-[64.5%] text-center text-[5.6cqw] font-medium tracking-[0.18em] uppercase opacity-65">
        {face.subtitle ?? ''}
      </p>

      <div className="absolute inset-x-[8%] bottom-[5%] flex items-end justify-between">
        <CreatureStat label="ATK" value={face.attack} />
        <span aria-hidden="true" className="mb-[5cqw] text-[4cqw] opacity-30">
          ◆
        </span>
        <CreatureStat label="DEF" value={face.defense} />
      </div>
    </div>
  )
}

function CreatureStat({
  label,
  value,
}: {
  readonly label: string
  readonly value: string
}) {
  return (
    <div className="flex flex-col items-center gap-[1.4cqw]">
      <span className="text-[4.8cqw] leading-none font-bold tracking-[0.24em] uppercase opacity-75">
        {label}
      </span>
      <span className="flex size-[13cqw] items-center justify-center rounded-full border-2 border-current text-[8.5cqw] leading-none font-bold">
        {value}
      </span>
    </div>
  )
}