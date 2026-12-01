import { cn } from '@/shared/utils/cn'
import {
  DAVINCI_TILE_RING,
  DAVINCI_TILE_SURFACE,
  type CardDaVinciFace,
} from '../playing-card'

/**
 * 达芬奇密码数字牌：整面实体黑 / 白色块，中央大数字。
 * 鬼牌没有数值，用一根居中的横线表示；四角保留同样的角标便于横向成排阅读。
 */
export function DaVinciFace({ face }: { readonly face: CardDaVinciFace }) {
  const joker = face.rank === null

  return (
    <div className={cn('absolute inset-0', DAVINCI_TILE_SURFACE[face.color])}>
      <div
        aria-hidden="true"
        className={cn('pointer-events-none absolute inset-[4%] rounded-[5%] border', DAVINCI_TILE_RING[face.color])}
      />

      <CornerMark joker={joker} rank={face.rank} className="top-[5%] left-[7%]" />
      <CornerMark
        joker={joker}
        rank={face.rank}
        className="right-[7%] bottom-[5%] rotate-180"
      />

      <span className="absolute inset-0 flex items-center justify-center">
        {joker ? (
          <span
            aria-hidden="true"
            className="h-[9cqw] w-[54cqw] rounded-full bg-current"
          />
        ) : (
          <span className="text-[46cqw] leading-none font-black">
            {face.rank}
          </span>
        )}
      </span>
    </div>
  )
}

interface CornerMarkProps {
  readonly joker: boolean
  readonly rank: number | null
  readonly className: string
}

function CornerMark({ joker, rank, className }: CornerMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('absolute flex size-[13cqw] items-center justify-center', className)}
    >
      {joker ? (
        <span className="h-[3.4cqw] w-[10cqw] rounded-full bg-current" />
      ) : (
        <span className="text-[12cqw] leading-none font-black">{rank}</span>
      )}
    </span>
  )
}