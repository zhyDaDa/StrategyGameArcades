import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_SURFACE,
  CARD_TONE_TEXT,
  type CardUnoFace,
} from '../playing-card'

export function UnoFace({ face }: { readonly face: CardUnoFace }) {
  const tone = face.tone ?? 'primary'

  return (
    <div className={cn('absolute inset-0', CARD_TONE_SURFACE[tone])}>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 140"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <path d="M0 0H52C39 15 17 32 0 42Z" fill="var(--card-uno-paper)" />
        <path d="M100 140H48C61 125 83 108 100 98Z" fill="var(--card-uno-paper)" />
        <ellipse
          cx="50"
          cy="70"
          rx="38"
          ry="20"
          transform="rotate(-42 50 70)"
          fill="var(--card-uno-paper)"
        />
      </svg>

      <span
        className={cn(
          'absolute top-[5%] left-[7%] text-[13cqw] leading-none font-black',
          CARD_TONE_TEXT[tone],
        )}
      >
        {face.value}
      </span>
      <span
        className={cn(
          'absolute right-[7%] bottom-[5%] rotate-180 text-[13cqw] leading-none font-black',
          CARD_TONE_TEXT[tone],
        )}
      >
        {face.value}
      </span>
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center text-[34cqw] leading-none font-black',
          CARD_TONE_TEXT[tone],
        )}
      >
        {face.value}
      </span>
    </div>
  )
}