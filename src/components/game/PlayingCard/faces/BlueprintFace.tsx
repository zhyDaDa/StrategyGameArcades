import { useId } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import type {
  CardBlueprintDiagram,
  CardBlueprintFace,
} from '../playing-card'

export function BlueprintFace({ face }: { readonly face: CardBlueprintFace }) {
  const rawId = useId()
  const gridId = `blueprint-grid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <div className="absolute inset-0 overflow-hidden bg-[var(--card-blueprint)] text-[var(--card-blueprint-line)]">
      <svg aria-hidden="true" className="absolute inset-0 size-full opacity-30">
        <defs>
          <pattern id={gridId} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="currentColor" strokeWidth="0.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridId})`} />
      </svg>

      <div className="absolute inset-[5%] border border-[color-mix(in_srgb,currentColor_35%,transparent)]" />

      <div className="absolute inset-x-[8%] top-[8%] flex items-start justify-between gap-[4%]">
        <div>
          <p className="font-mono text-[3cqw] tracking-[0.26em] uppercase opacity-60">
            Technical Plate
          </p>
          <h3 className="mt-[2%] font-mono text-[7.4cqw] leading-none font-semibold tracking-[0.12em] uppercase">
            {face.title}
          </h3>
        </div>
        <p className="text-right font-mono text-[5cqw] leading-tight tracking-[0.1em] uppercase opacity-75">
          {face.code}
        </p>
      </div>

      <div className="absolute inset-x-[13%] top-[31%] h-[37%] border border-[color-mix(in_srgb,currentColor_45%,transparent)]">
        <BlueprintDrawing
          diagram={face.diagram ?? 'engine'}
          className="absolute inset-[8%] size-[84%]"
        />
        <span
          aria-hidden="true"
          className="absolute -top-px -left-px size-[4cqw] border-t-2 border-l-2 border-current"
        />
        <span
          aria-hidden="true"
          className="absolute -right-px -bottom-px size-[4cqw] border-r-2 border-b-2 border-current"
        />
      </div>

      <div className="absolute inset-x-[8%] bottom-[12%] h-px bg-current opacity-25" />
      <div className="absolute inset-x-[8%] bottom-[6.5%] flex items-end justify-between gap-[4%] font-mono text-[5cqw] tracking-[0.1em] uppercase opacity-75">
        <span>{face.spec ?? 'SCALE 1:20'}</span>
        <span>REV C</span>
      </div>

      <div aria-hidden="true" className="absolute inset-y-[18%] right-[5.5%] flex flex-col justify-between">
        {Array.from({ length: 9 }).map((_, index) => (
          <span key={index} className={cn('h-px bg-current opacity-35', index % 2 === 0 ? 'w-[2.6cqw]' : 'w-[1.4cqw]')} />
        ))}
      </div>
    </div>
  )
}

const DRAWING: Record<CardBlueprintDiagram, ReactNode> = {
  engine: (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <circle cx="50" cy="50" r="26" />
      <circle cx="50" cy="50" r="11" />
      <circle cx="50" cy="50" r="4" fill="currentColor" />
      {Array.from({ length: 12 }).map((_, index) => {
        const angle = (index * Math.PI) / 6
        return (
          <line
            key={index}
            x1={50 + Math.cos(angle) * 26}
            y1={50 + Math.sin(angle) * 26}
            x2={50 + Math.cos(angle) * 33}
            y2={50 + Math.sin(angle) * 33}
          />
        )
      })}
      <path d="M50 85V96M50 4V15M4 50H15M85 50H96" strokeDasharray="3 3" opacity="0.6" />
    </svg>
  ),
  bridge: (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <path d="M4 74H96" />
      <path d="M10 74C24 38 76 38 90 74" />
      <path d="M10 74C24 46 76 46 90 74" opacity="0.55" />
      <path d="M22 68V86M50 56V86M78 68V86" />
      <path d="M4 86H96" opacity="0.55" />
      <path d="M14 22H86M14 22V30M86 22V30" strokeDasharray="3 3" opacity="0.6" />
    </svg>
  ),
  satellite: (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <rect x="40" y="34" width="20" height="32" rx="2" />
      <path d="M40 42H16M40 58H16M60 42H84M60 58H84" />
      <path d="M8 38H18V62H8ZM82 38H92V62H82Z" opacity="0.7" />
      <path d="M50 34V18M42 18C42 9 58 9 58 18" />
      <circle cx="50" cy="50" r="3" fill="currentColor" />
      <path d="M44 70L38 84H62L56 70" opacity="0.65" />
      <path d="M20 92H80" strokeDasharray="3 3" opacity="0.55" />
    </svg>
  ),
  tower: (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <path d="M28 92L42 16H58L72 92" />
      <path d="M35 58H65M31 76H69M38 39H62" />
      <path d="M58 16H98M86 16V34" opacity="0.8" />
      <path d="M50 34L86 34M50 34V48" />
      <circle cx="86" cy="42" r="5" />
      <path d="M14 92H86" opacity="0.55" />
      <path d="M42 16H58L50 4Z" fill="currentColor" opacity="0.5" stroke="none" />
    </svg>
  ),
}

function BlueprintDrawing({
  diagram,
  className,
}: {
  readonly diagram: CardBlueprintDiagram
  readonly className?: string
}) {
  return <div className={cn('flex items-center justify-center', className)}>{DRAWING[diagram]}</div>
}