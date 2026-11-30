import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_WASH,
  type CardPosterFace,
} from '../playing-card'

export function PosterFace({ face }: { readonly face: CardPosterFace }) {
  const tone = face.tone ?? 'blue'

  return (
    <div className={cn('absolute inset-0 overflow-hidden', CARD_TONE_WASH[tone])}>
      <span
        aria-hidden="true"
        className="absolute -bottom-[17%] -left-[5%] select-none text-[165cqw] leading-[0.74] font-black tracking-[-0.05em] text-white/30"
      >
        {face.glyph}
      </span>

      <div className="absolute inset-x-[6%] top-[6%] rounded-[5%] bg-white/25 px-[6%] py-[6%] text-[var(--text-primary)]">
        <div className="flex items-start justify-between">
          <span className="font-mono text-[5cqw] leading-none font-semibold tracking-[0.16em]">
            {face.index ?? 'NO. 00'}
          </span>
          <span
            aria-hidden="true"
            className="mt-[0.4cqw] size-[6cqw] border-2 border-current opacity-35"
          />
        </div>

        <h3 className="mt-[9%] text-[18cqw] leading-[0.86] font-black tracking-[-0.01em]">
          {face.title}
        </h3>

        <div aria-hidden="true" className="mt-[8%] h-[0.8cqw] w-[34%] bg-current opacity-70" />

        <p className="mt-[7%] text-[6.4cqw] leading-snug font-medium opacity-80">
          {face.caption ?? ''}
        </p>
      </div>
    </div>
  )
}