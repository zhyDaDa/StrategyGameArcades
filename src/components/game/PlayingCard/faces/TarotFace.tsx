import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_TEXT,
  type CardTarotFace,
} from '../playing-card'

export function TarotFace({ face }: { readonly face: CardTarotFace }) {
  const tone = face.tone ?? 'ink'

  return (
    <div
      className={cn(
        'absolute inset-0 bg-[var(--card-tarot-paper)]',
        CARD_TONE_TEXT[tone],
      )}
    >
      <div className="absolute inset-[2.5%] rounded-[2%] border border-[color-mix(in_srgb,currentColor_36%,transparent)]" />
      <div className="absolute inset-[4.5%] rounded-[1.5%] border border-[color-mix(in_srgb,currentColor_18%,transparent)]" />

      <div className="relative flex size-full flex-col items-center px-[10%] py-[8%]">
        <div className="flex items-center gap-[5%] text-[9cqw] leading-none font-serif">
          <span aria-hidden="true" className="h-px w-[12cqw] bg-current opacity-40" />
          <span>{face.numeral}</span>
          <span aria-hidden="true" className="h-px w-[12cqw] bg-current opacity-40" />
        </div>

        <div className="relative mt-[2%] flex w-full flex-1 items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 120"
            preserveAspectRatio="none"
            className="absolute inset-[3%] h-[94%] w-[94%] opacity-45"
          >
            <path
              d="M6 118V46C6 22 26 6 50 6S94 22 94 46V118"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M13 118V48C13 27 30 12 50 12S87 27 87 48V118"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              opacity="0.8"
            />
          </svg>

          {face.art ?? <TarotOrnament />}
        </div>

        <p className="mt-[1%] text-[5cqw] leading-none tracking-[0.32em] whitespace-nowrap uppercase opacity-65">
          {face.keyword ?? ''}
        </p>
        <h3 className="mt-[3%] font-serif text-[11cqw] leading-none tracking-tight">
          {face.title}
        </h3>
        <div
          aria-hidden="true"
          className="mt-[3%] flex items-center gap-[3%] text-[3.2cqw] opacity-50"
        >
          <span>✦</span>
          <span>✦</span>
          <span>✦</span>
        </div>
      </div>
    </div>
  )
}

/** 无具象意义的几何占位：正式纹样由调用方通过 `art` 注入 SVG。 */
function TarotOrnament() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="relative h-[36%] w-auto"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M50 8L78 50L50 92L22 50Z" />
      <path d="M50 26L66 50L50 74L34 50Z" opacity="0.6" />
      <circle cx="50" cy="50" r="3.5" fill="currentColor" stroke="none" />
    </svg>
  )
}