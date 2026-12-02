import { UNO_WILD_SURFACE } from '@/components/game/PlayingCard'
import { cn } from '@/shared/utils/cn'

export interface UnoCardBackProps {
  readonly className?: string
}

/**
 * UNO 牌背：深墨底 + 斜置纸白椭圆 + UNO 字标。
 * 与牌面的斜向椭圆共用同一套几何语言，不承载任何可见信息。
 */
export function UnoCardBack({ className }: UnoCardBackProps) {
  return (
    <div
      className={cn(
        '@container absolute inset-0 overflow-hidden rounded-[7%] border-[1.5px] border-[color-mix(in_srgb,var(--card-uno-paper)_24%,transparent)]',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 140"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <rect width="100" height="140" fill={UNO_WILD_SURFACE} />
        <ellipse
          cx="50"
          cy="70"
          rx="31"
          ry="44"
          transform="rotate(-42 50 70)"
          fill="var(--card-uno-paper)"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className="rotate-[-42deg] text-[17cqw] leading-none font-black tracking-[-0.03em] text-[#23251f]"
        >
          UNO
        </span>
      </div>
    </div>
  )
}