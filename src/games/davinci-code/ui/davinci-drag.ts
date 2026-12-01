import { legalInsertIndices } from '../domain/rules'
import type { DaVinciObservedTile } from '../domain/types'

/** 与 PlayingCard 的 onDragStart / onDragMove / onDragRelease 一致：Motion 的页面坐标。 */
export interface DragPoint {
  readonly x: number
  readonly y: number
}

const VERTICAL_SLOP = 64
/**
 * 必须大于半张牌宽：抽到的牌落进牌行时，预览缝隙会把整排往左推半张牌，
 * 留足余量后指针在边缘附近不会因为缝隙开合反复进出命中区，从而杜绝抖动。
 */
const HORIZONTAL_SLOP = 56

export interface GapSlot {
  readonly left: number
  readonly right: number
}

/**
 * 拖拽开始时冻结的插入几何：完整牌行每一张牌占位的页面坐标。
 * 拖拽中牌行里的牌会收缩、让位并移动，但落点判断始终用这份「隐形容器」，
 * 不再读取实时 DOM，避免预览缝隙开合导致命中结果来回抖动。
 */
export interface GapGeometry {
  readonly slots: readonly GapSlot[]
  readonly top: number
  readonly bottom: number
}

export function captureGapGeometry(container: HTMLElement): GapGeometry | null {
  const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-card-id]'))
  if (cards.length === 0) {
    return null
  }

  const rects = cards.map((element) => element.getBoundingClientRect())
  return {
    slots: rects.map((rect) => ({
      left: rect.left + window.scrollX,
      right: rect.right + window.scrollX,
    })),
    top: Math.min(...rects.map((rect) => rect.top + window.scrollY)),
    bottom: Math.max(...rects.map((rect) => rect.bottom + window.scrollY)),
  }
}

/**
 * 指针落在冻结几何里的哪个插入缝隙（0..n，n = 卡牌数）。
 * 返回 null 表示指针不在这一排牌附近。
 */
export function resolveGapIndex(geometry: GapGeometry, point: DragPoint): number | null {
  const { slots } = geometry
  if (slots.length === 0) {
    return null
  }

  const left = slots[0].left
  const right = slots[slots.length - 1].right
  if (
    point.x < left - HORIZONTAL_SLOP ||
    point.x > right + HORIZONTAL_SLOP ||
    point.y < geometry.top - VERTICAL_SLOP ||
    point.y > geometry.bottom + VERTICAL_SLOP
  ) {
    return null
  }

  for (let index = 0; index < slots.length; index += 1) {
    const slot = slots[index]
    // 牌重叠时不能拿整张牌的中点当边界，否则边界会落进下一张牌里；
    // 缝隙中心取两张牌左缘的中点，最后一张牌的缝隙取牌宽内的中点。
    const next = slots[index + 1]
    const boundary =
      next === undefined ? (slot.left + slot.right) / 2 : (slot.left + next.left) / 2
    if (point.x < boundary) {
      return index
    }
  }
  return slots.length
}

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