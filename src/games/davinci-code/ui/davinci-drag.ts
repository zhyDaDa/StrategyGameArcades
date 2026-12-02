import { legalInsertIndices } from '../domain/rules'
import type { DaVinciObservedTile } from '../domain/types'

/**
 * 数字牌的落点：在规则允许的缝隙里取离指针最近的一个。
 * 鬼牌夹在数字之间时左右两侧都合法，由指针落点决定选哪边。
 */
export function resolveNumberInsertIndex(
  row: readonly DaVinciObservedTile[],
  tile: DaVinciObservedTile,
  hintIndex: number,
): number {
  const legal = legalInsertIndices(row, tile)
  if (legal.length === 0) {
    throw new Error('这张数字牌没有合法的落点。')
  }
  let nearest = legal[0]
  for (const index of legal) {
    if (Math.abs(index - hintIndex) < Math.abs(nearest - hintIndex)) {
      nearest = index
    }
  }
  return nearest
}