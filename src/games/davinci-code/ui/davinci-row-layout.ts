/**
 * 一排牌的横向几何：牌宽固定，牌一多就把相邻两张牌左缘的距离（step）压小；
 * step 小于牌宽时缝隙为负，表现为牌与牌重叠，但每张牌左侧的角标始终露出来。
 * step 是「牌数 + 牌行可用宽度」的函数，落牌、窗口缩放后自动重算，不存在固定间距。
 */

/** PlayingCard 的 sm 尺寸（w-[4.5rem]）对应宽度；首次测量前用它兜底。 */
export const DAVINCI_TILE_WIDTH = 72

/** 牌量充裕时的标准缝隙：原先槽位与 0 宽预览缝之间各有 gap-1，视觉上约 8px。 */
export const DAVINCI_TILE_GAP = 8

/** 牌行左右内边距，等同 px-3；换算可用宽度时要扣掉。 */
export const DAVINCI_ROW_PADDING = 12

/** 极限压缩时左缘仍要分开这么多，否则连角标都看不到。 */
export const DAVINCI_MIN_STEP = 8

/**
 * 相邻两张牌左缘的距离（step = 牌宽 + 缝隙，缝隙可以为负）。
 * slotCount 是这一排实际占位的数量：字面上的牌数，加上插入预览的空槽，
 * 再减掉正被拖出、占位收缩为 0 的那张。
 */
export function resolveDaVinciRowStep(
  availableWidth: number,
  slotCount: number,
  cardWidth: number,
): number {
  const comfortable = cardWidth + DAVINCI_TILE_GAP
  if (slotCount <= 1) {
    return comfortable
  }

  const fit = (availableWidth - cardWidth) / (slotCount - 1)
  return Math.max(DAVINCI_MIN_STEP, Math.min(comfortable, fit))
}