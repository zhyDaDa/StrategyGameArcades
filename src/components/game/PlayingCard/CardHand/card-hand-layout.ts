import { CARD_ASPECT_RATIO, type CardSize } from '../playing-card'

/**
 * 手牌横向几何：牌宽固定，牌一多就压缩相邻两张牌左缘的距离（step），
 * step 小于牌宽时缝隙为负，表现为重叠，但每张牌左侧的角标始终露出来。
 * 可用宽度由组件自己量取，调用方不传容器宽度。
 */

/** 首次测量前的牌宽兜底；数值与 CARD_SIZE_CLASS 的 Tailwind 宽度一致。 */
export const CARD_HAND_FALLBACK_WIDTH: Record<CardSize, number> = {
  sm: 72,
  md: 112,
  lg: 144,
  xl: 208,
}

/** 牌量充裕时的标准缝隙。 */
export const CARD_HAND_GAP = 8

/** 极限压缩时左缘仍要分开这么多，否则连角标都看不到。 */
export const CARD_HAND_MIN_STEP = 8

const STAGGER_DEG = 2.2
const MAX_TILT_DEG = 6
const MAX_LIFT_PX = 6

/**
 * 相邻两张牌左缘的距离（step = 牌宽 + 缝隙，缝隙可以为负）。
 * slotCount 是这一排实际占位的数量：字面上的牌数，加上插入预览的空槽，
 * 再减掉正被拖出、占位收缩为 0 的那张。
 */
export function resolveCardHandStep(
  availableWidth: number,
  slotCount: number,
  cardWidth: number,
): number {
  const comfortable = cardWidth + CARD_HAND_GAP
  if (slotCount <= 1) {
    return comfortable
  }

  const fit = (availableWidth - cardWidth) / (slotCount - 1)
  return Math.max(CARD_HAND_MIN_STEP, Math.min(comfortable, fit))
}

export interface CardHandTilt {
  readonly rotate: number
  readonly lift: number
}

/** 错落排布：以中轴为界向两侧倾斜，越靠边缘抬得越高。 */
export function resolveCardHandTilt(index: number, count: number): CardHandTilt {
  const offset = index - (count - 1) / 2
  return {
    rotate: Math.max(
      -MAX_TILT_DEG,
      Math.min(MAX_TILT_DEG, offset * STAGGER_DEG),
    ),
    lift: -Math.min(MAX_LIFT_PX, Math.abs(offset) * 1.5),
  }
}

export function cardHandHeight(cardWidth: number): number {
  return cardWidth / CARD_ASPECT_RATIO
}