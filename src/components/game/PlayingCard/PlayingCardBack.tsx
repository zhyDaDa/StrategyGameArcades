import { cn } from '@/shared/utils/cn'

export interface PlayingCardBackProps {
  readonly className?: string
}

/**
 * 牌背：深墨绿底 + 双层细边 + 斜纹与菱形徽记。
 * 不承载任何游戏信息，保证不同卡牌游戏共用同一张牌背。
 */
export function PlayingCardBack({ className }: PlayingCardBackProps) {
  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden rounded-[7%] bg-[var(--card-back)] text-[var(--card-back-ink)]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-15 [background-image:repeating-linear-gradient(45deg,currentColor_0_1px,transparent_1px_7px)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[5%] rounded-[4%] border border-[color-mix(in_srgb,currentColor_28%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[9%] rounded-[3%] border border-[color-mix(in_srgb,currentColor_16%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center"
      >
        <div className="relative size-[26%] rotate-45 border border-[color-mix(in_srgb,currentColor_70%,transparent)]">
          <div className="absolute inset-[26%] border border-[color-mix(in_srgb,currentColor_44%,transparent)]" />
          <div className="absolute inset-[42%] bg-current" />
        </div>
      </div>
    </div>
  )
}