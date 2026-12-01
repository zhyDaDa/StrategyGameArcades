import {
  DAVINCI_TILE_RING,
  DAVINCI_TILE_SURFACE,
  type DaVinciTileColor,
} from '@/components/game/PlayingCard'
import { cn } from '@/shared/utils/cn'

export interface DaVinciTileBackProps {
  readonly color: DaVinciTileColor
}

/**
 * 达芬奇密码专用牌背：底色与正面同为黑 / 白，让对手能看出这是黑牌还是白牌；
 * 中央一枚「>」，表示观看者从左到右看到的是从大到小（对方视角的升序被镜像）。
 */
export function DaVinciTileBack({ color }: DaVinciTileBackProps) {
  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden rounded-[7%] border-[1.5px] border-[color-mix(in_srgb,var(--text-primary)_30%,transparent)]',
        DAVINCI_TILE_SURFACE[color],
      )}
    >
      <div
        aria-hidden="true"
        className={cn('pointer-events-none absolute inset-[4%] rounded-[5%] border', DAVINCI_TILE_RING[color])}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 140"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 size-full"
      >
        <path
          d="M35 45 L65 70 L35 95"
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}