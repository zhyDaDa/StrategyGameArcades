import { PlayerSymbolShape } from '@/components/game/PlayerSymbol/PlayerSymbol'
import {
  PLAYER_SEAT_META,
  PLAYER_SEAT_ON_COLOR,
} from '@/presentation/player-seats/player-seats'
import type { CardBrandFace } from '../playing-card'

/** 产品标志牌：满版玩家色 + 中央极粗纸白符号，颜色与符号直接复用玩家视觉语言。 */
export function BrandFace({ face }: { readonly face: CardBrandFace }) {
  const meta = PLAYER_SEAT_META[face.seat]

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 140"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
    >
      <rect width="100" height="140" fill={meta.color} />
      <g transform="translate(50 70) scale(0.68) translate(-50 -50)">
        <PlayerSymbolShape
          symbol={meta.symbol}
          stroke={PLAYER_SEAT_ON_COLOR}
          strokeWidth={16}
        />
      </g>
    </svg>
  )
}