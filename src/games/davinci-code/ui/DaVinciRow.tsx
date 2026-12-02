import type { RefObject } from 'react'
import {
  CardHand,
  type CardDragEvent,
  type CardHandDropSettle,
} from '@/components/game/PlayingCard'
import { toDaVinciHandCard, type DaVinciSpotlightTone } from './DaVinciTile'
import type { DaVinciViewRow } from './davinci-view-model'

/** 一次落牌后，卡片从释放位置飞回槽位的起点偏移（页面坐标）。 */
export type DaVinciDropSettle = CardHandDropSettle

export interface DaVinciRowProps {
  readonly row: DaVinciViewRow
  readonly guessable: boolean
  readonly selectedTileId: string | null
  readonly onSelectTile?: (tileId: string | null) => void
  readonly draggableJokerIds?: ReadonlySet<string>
  /** 正在被拖出的牌；它的占位会立即收缩，牌行只保留三张牌的样子。 */
  readonly draggingTileId?: string | null
  /** 猜牌阶段提示对方暗牌可以点选：未选中的暗牌轻轻脉冲。 */
  readonly pulseSelectable?: boolean
  /** 上一次猜牌涉及的牌：描边标出被猜目标或猜错的代价牌。 */
  readonly spotlightTileId?: string | null
  readonly spotlightTone?: DaVinciSpotlightTone | null
  /** 拖拽中的插入预览缝隙；null 表示不展开。 */
  readonly hoverIndex: number | null
  /** 已落定的牌：从释放位置飞回槽位的起点偏移，按牌 ID 记住上一次落点。 */
  readonly dropSettles?: Readonly<Record<string, DaVinciDropSettle>>
  /** 落定动画结束：让外层移除这条记录，槽位恢复正常 key 与共享布局。 */
  readonly onDropSettleComplete?: (tileId: string) => void
  readonly onDragStart?: (event: CardDragEvent) => void
  readonly onDragMove?: (event: CardDragEvent) => void
  readonly onDragRelease?: (event: CardDragEvent) => void
  readonly containerRef?: RefObject<HTMLDivElement | null>
}

/**
 * 一排牌。不预置虚线加号槽位：拖拽时由外层根据指针算出插入缝隙，
 * 只在该缝隙处把左右两张牌撑开，给出“可以放这里”的即时预览。
 */
export function DaVinciRow({
  row,
  guessable,
  selectedTileId,
  onSelectTile,
  draggableJokerIds,
  draggingTileId = null,
  pulseSelectable = false,
  spotlightTileId = null,
  spotlightTone = null,
  hoverIndex,
  dropSettles,
  onDropSettleComplete,
  onDragStart,
  onDragMove,
  onDragRelease,
  containerRef,
}: DaVinciRowProps) {
  const items = row.tiles.map((tile) =>
    toDaVinciHandCard(tile, {
      selectable: guessable && tile.hidden,
      selected: selectedTileId === tile.id,
      onSelect: onSelectTile,
      draggable: draggableJokerIds?.has(tile.id) === true,
      dragSnapToOrigin: hoverIndex === null,
      layoutId: tile.id,
      burned: tile.revealed,
      pulse: pulseSelectable && guessable && tile.hidden && selectedTileId !== tile.id,
      spotlight: tile.id === spotlightTileId ? spotlightTone : null,
    }),
  )

  return (
    <CardHand
      items={items}
      size="sm"
      neat
      hoverGapIndex={hoverIndex}
      draggingCardId={draggingTileId}
      dropSettles={dropSettles}
      onDropSettleComplete={onDropSettleComplete}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragRelease={onDragRelease}
      containerRef={containerRef}
      empty={
        <p className="px-2 py-6 text-center text-xs text-muted-foreground">
          这一排还没有牌。
        </p>
      }
    />
  )
}