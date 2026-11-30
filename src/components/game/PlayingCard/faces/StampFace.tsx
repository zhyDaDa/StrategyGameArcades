import { useId } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_TEXT,
  type CardStampEmblem,
  type CardStampFace,
} from '../playing-card'

const PERFORATION_TOP = [3.5, 10.5, 17.5, 24.5, 31.5, 38.5, 45.5, 52.5, 59.5, 66.5, 73.5, 80.5, 87.5, 94.5]
const PERFORATION_SIDE = Array.from({ length: 20 }, (_, index) => 3.5 + index * 7)

export function StampFace({ face }: { readonly face: CardStampFace }) {
  const rawId = useId()
  const maskId = `stamp-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const tone = face.tone ?? 'ink'

  return (
    <div className="absolute inset-0 text-[var(--card-stamp-ink)]">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 140"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <mask id={maskId}>
            <rect width="100" height="140" fill="white" />
            {PERFORATION_TOP.map((x) => (
              <circle key={`t-${x}`} cx={x} cy="0" r="3.2" fill="black" />
            ))}
            {PERFORATION_TOP.map((x) => (
              <circle key={`b-${x}`} cx={x} cy="140" r="3.2" fill="black" />
            ))}
            {PERFORATION_SIDE.map((y) => (
              <circle key={`l-${y}`} cx="0" cy={y} r="3.2" fill="black" />
            ))}
            {PERFORATION_SIDE.map((y) => (
              <circle key={`r-${y}`} cx="100" cy={y} r="3.2" fill="black" />
            ))}
          </mask>
        </defs>
        <rect width="100" height="140" fill="var(--card-stamp-paper)" mask={`url(#${maskId})`} />
        <rect
          x="5"
          y="5"
          width="90"
          height="130"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeDasharray="1.5 2.5"
          opacity="0.45"
        />
      </svg>

      <div className="absolute inset-[9%] flex flex-col">
        <div className="flex items-start justify-between gap-[4%]">
          <span className="text-[3.2cqw] leading-tight tracking-[0.24em] uppercase opacity-65">
            {face.country}
          </span>
          <span
            className={cn(
              'font-serif text-[11cqw] leading-none font-semibold',
              CARD_TONE_TEXT[tone],
            )}
          >
            {face.value}
          </span>
        </div>

        <div className="relative mt-[5%] flex flex-1 items-center justify-center">
          <div className="relative flex aspect-[3/4] w-[56%] items-center justify-center rounded-[50%] border-[0.8cqw] border-current">
            <div
              aria-hidden="true"
              className="absolute inset-[5%] rounded-[50%] border border-current opacity-35"
            />
            <StampEmblem
              emblem={face.emblem ?? 'ship'}
              className={cn('h-[52%] w-auto', CARD_TONE_TEXT[tone])}
            />
          </div>
        </div>

        <p className="text-center text-[3.8cqw] leading-tight tracking-[0.3em] uppercase opacity-70">
          {face.title}
        </p>
        <p className="mt-[1%] text-center text-[2.6cqw] tracking-[0.34em] uppercase opacity-40">
          Table Post · 1924
        </p>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 100 60"
        className="pointer-events-none absolute top-[11%] left-[-8%] w-[72%] opacity-25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <circle cx="24" cy="30" r="13" />
        <circle cx="24" cy="30" r="9" strokeDasharray="2 2" />
        <path d="M36 22C46 16 56 30 66 24S86 16 98 24M36 30C46 24 56 36 66 30S86 24 98 30M36 38C46 32 56 44 66 38S86 32 98 38" />
      </svg>
    </div>
  )
}

const EMBLEM: Record<CardStampEmblem, ReactNode> = {
  ship: (
    <svg aria-hidden="true" viewBox="0 0 80 70" className="h-full w-auto" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M38 8V44M38 12L14 40H38M38 16L60 40H38" strokeLinejoin="round" />
      <path d="M8 48H70L60 62H18Z" fill="currentColor" fillOpacity="0.18" strokeLinejoin="round" />
      <path d="M8 48L2 58M70 48L78 58" opacity="0.5" />
    </svg>
  ),
  bird: (
    <svg aria-hidden="true" viewBox="0 0 80 70" className="h-full w-auto" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        d="M6 38C20 22 32 26 40 33C48 26 60 22 74 38C62 36 52 40 40 50C28 40 18 36 6 38Z"
        fill="currentColor"
        fillOpacity="0.16"
        strokeLinejoin="round"
      />
      <path d="M40 50V62M32 56L40 62L48 56" opacity="0.6" />
    </svg>
  ),
  crown: (
    <svg aria-hidden="true" viewBox="0 0 80 70" className="h-full w-auto" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        d="M10 50L16 20L30 34L40 12L50 34L64 20L70 50Z"
        fill="currentColor"
        fillOpacity="0.14"
        strokeLinejoin="round"
      />
      <path d="M12 56H68" />
      <circle cx="16" cy="18" r="2.6" fill="currentColor" />
      <circle cx="40" cy="9" r="2.6" fill="currentColor" />
      <circle cx="64" cy="18" r="2.6" fill="currentColor" />
    </svg>
  ),
  flower: (
    <svg aria-hidden="true" viewBox="0 0 80 70" className="h-full w-auto" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="40" cy="24" r="11" />
      <circle cx="54" cy="36" r="11" />
      <circle cx="49" cy="52" r="11" />
      <circle cx="31" cy="52" r="11" />
      <circle cx="26" cy="36" r="11" />
      <circle cx="40" cy="38" r="6" fill="currentColor" />
      <path d="M40 60V68" opacity="0.5" />
    </svg>
  ),
}

function StampEmblem({
  emblem,
  className,
}: {
  readonly emblem: CardStampEmblem
  readonly className?: string
}) {
  return <div className={cn('flex items-center justify-center', className)}>{EMBLEM[emblem]}</div>
}