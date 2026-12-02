import type { CardFace } from '@/components/game/PlayingCard'
import type { UnoCard } from '../domain/types'
import { unoCardColor, unoCardGlyph, unoCardLabel } from './uno-view-model'

/** 领域牌 → 通用卡牌组件牌面；只做映射，不参与规则。 */
export function toUnoCardFace(card: UnoCard): CardFace {
  return {
    layout: 'uno',
    value: unoCardGlyph(card),
    color: unoCardColor(card),
    wildMark: card.type === 'wild',
    title: unoCardLabel(card),
  }
}