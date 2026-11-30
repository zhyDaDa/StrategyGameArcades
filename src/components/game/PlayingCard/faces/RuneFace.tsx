import type { CardRuneFace } from '../playing-card'

const RUNE_PATHS = {
  fehu: 'M42 12V92M42 32L74 14M42 60L74 42',
  raidho: 'M42 12V92M42 12L74 30L42 52M42 52L74 80',
  algiz: 'M50 12V92M50 42L24 14M50 42L76 14',
  othala: 'M50 16L80 44L50 72L20 44ZM20 44L6 94M80 44L94 94',
} as const

export function RuneFace({ face }: { readonly face: CardRuneFace }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[var(--card-rune-stone)] text-[var(--card-rune-gold)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.035] [background-image:repeating-linear-gradient(112deg,currentColor_0_1px,transparent_1px_6px)]"
      />
      <div className="absolute inset-[3%] rounded-[2%] border border-[color-mix(in_srgb,currentColor_42%,transparent)]" />
      <div className="absolute inset-[5%] rounded-[1.5%] border border-[color-mix(in_srgb,currentColor_18%,transparent)]" />

      <div className="absolute inset-x-[9%] top-[7%] flex items-center justify-between text-[3.4cqw] tracking-[0.3em] uppercase opacity-60">
        <span>Rune</span>
        <span>Stele</span>
      </div>

      <div className="absolute inset-x-[9%] top-[12%] bottom-[34%] flex items-center justify-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="h-[78%] w-auto"
          fill="none"
          stroke="currentColor"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            strokeWidth="0.9"
            strokeDasharray="2 5"
            opacity="0.55"
          />
          <circle cx="50" cy="50" r="38" strokeWidth="0.6" opacity="0.3" />
          <path d={RUNE_PATHS[face.rune ?? 'fehu']} strokeWidth="6.5" />
        </svg>
      </div>

      <div className="absolute inset-x-[9%] bottom-[27%] text-center">
        <h3 className="text-[8.6cqw] leading-none font-semibold tracking-[0.24em] uppercase">
          {face.title}
        </h3>
        <div className="mt-[4%] flex items-center justify-center gap-[3%] opacity-55">
          <span aria-hidden="true" className="h-px w-[18%] bg-current" />
          <span aria-hidden="true" className="text-[3cqw]">◆</span>
          <span aria-hidden="true" className="h-px w-[18%] bg-current" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-[9%] top-[75%] h-px bg-current opacity-35"
      />
      <p className="absolute inset-x-[9%] top-[77%] bottom-[4%] flex items-center justify-center text-center text-[5.3cqw] leading-snug tracking-[0.02em] opacity-80">
        {face.keyword}
      </p>
    </div>
  )
}