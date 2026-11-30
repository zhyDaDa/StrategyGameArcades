import { cn } from '@/shared/utils/cn'
import type { CardBackLevel } from './playing-card'

export interface PlayingCardBackProps {
  readonly className?: string
  /** 牌背等级：0 为普通牌背，1–3 在花色外叠加同心圆环。 */
  readonly level?: CardBackLevel
}

const BACK_SUITS = [
  { symbol: '♠', tone: 'text-[var(--card-back-ink)]' },
  { symbol: '♥', tone: 'text-[var(--card-back-warm)]' },
  { symbol: '♦', tone: 'text-[var(--card-back-warm)]' },
  { symbol: '♣', tone: 'text-[var(--card-back-ink)]' },
] as const

const BACK_RING_SIZE = ['size-[46cqw]', 'size-[62cqw]', 'size-[78cqw]'] as const

/**
 * 牌背：深墨绿底、双层细边，中央正摆四个经典花色。
 * 成长牌用花色外的一到三圈同心圆表示等级；不承载任何游戏内可见信息。
 */
export function PlayingCardBack({ className, level = 0 }: PlayingCardBackProps) {
  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden rounded-[7%] border-[1.5px] border-[color-mix(in_srgb,var(--card-back-ink)_38%,transparent)] bg-[var(--card-back)] text-[var(--card-back-ink)]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06] [background-image:repeating-linear-gradient(45deg,currentColor_0_1px,transparent_1px_8px)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[4.5%] rounded-[4%] border border-[color-mix(in_srgb,currentColor_26%,transparent)]"
      />

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          {BACK_RING_SIZE.slice(0, level).map((size) => (
            <span
              key={size}
              aria-hidden="true"
              className={cn(
                'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.55cqw] border-[color-mix(in_srgb,currentColor_24%,transparent)] bg-[color-mix(in_srgb,currentColor_5%,transparent)]',
                size,
              )}
            />
          ))}

          <div
            aria-hidden="true"
            className="relative grid grid-cols-2 gap-x-[1.2cqw] gap-y-[0.8cqw] text-[14cqw] leading-none"
          >
            {BACK_SUITS.map((suit) => (
              <span
                key={suit.symbol}
                className={cn(
                  'flex size-[15cqw] items-center justify-center',
                  suit.tone,
                )}
              >
                {suit.symbol}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}