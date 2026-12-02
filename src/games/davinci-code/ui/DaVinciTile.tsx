import { motion } from 'motion/react'
import {
  PlayingCard,
  type CardDragEvent,
  type CardFace,
  type CardHandItem,
  type CardSize,
} from '@/components/game/PlayingCard'
import { motionTokens } from '@/presentation/motion/tokens'
import { cn } from '@/shared/utils/cn'
import type { DaVinciObservedTile } from '../domain/types'
import { tileLabel } from './davinci-view-model'
import { DaVinciTileBack } from './DaVinciTileBack'

/** 暗牌的正面占位：既不渲染真实数值，也避免被 DOM 检查读出。 */
const HIDDEN_FACE: CardFace = {
  layout: 'corner',
  corners: {},
  title: '暗牌',
}

function faceOf(tile: DaVinciObservedTile): CardFace {
  if (tile.hidden || tile.color === null) {
    return HIDDEN_FACE
  }
  return {
    layout: 'davinci',
    color: tile.color,
    rank: tile.rank,
    title: tileLabel(tile),
  }
}

/** 上一次猜牌里被点亮的牌：猜中 / 猜错 / 猜错的代价牌。 */
export type DaVinciSpotlightTone = 'hit' | 'miss'

export interface DaVinciHandCardOptions {
  readonly selectable?: boolean
  readonly selected?: boolean
  readonly draggable?: boolean
  readonly dragSnapToOrigin?: boolean
  readonly layoutId?: string
  readonly onSelect?: (tileId: string | null) => void
  /** 已被看穿的牌压一块「门板」。 */
  readonly burned?: boolean
  /** 轻轻放大缩小，提示这张牌现在可以被点选。 */
  readonly pulse?: boolean
  readonly spotlight?: DaVinciSpotlightTone | null
}

/** 把观察到的牌映射成通用手牌条目；牌面、描边与门板仍由本游戏决定。 */
// eslint-disable-next-line react-refresh/only-export-components -- 与独立牌共用同一套牌面 / 门板视觉
export function toDaVinciHandCard(
  tile: DaVinciObservedTile,
  options: DaVinciHandCardOptions = {},
): CardHandItem {
  const faceUp = !tile.hidden
  const burned = options.burned === true
  const spotlight = options.spotlight ?? null
  const overlay =
    burned || spotlight !== null ? (
      <>
        {burned ? <BurnPanel /> : null}
        {spotlight !== null ? <SpotlightFrame tone={spotlight} /> : null}
      </>
    ) : undefined

  return {
    id: tile.id,
    face: faceOf(tile),
    faceUp,
    back: tile.color === null ? undefined : <DaVinciTileBack color={tile.color} />,
    ariaLabel: tileLabel(tile),
    inspectable: faceUp,
    selected: options.selected === true,
    onSelect:
      options.selectable === true && options.onSelect !== undefined
        ? (next) => options.onSelect?.(next ? tile.id : null)
        : undefined,
    draggable: options.draggable === true,
    dragSnapToOrigin: options.dragSnapToOrigin,
    layoutId: options.layoutId,
    pulse: options.pulse === true,
    overlay,
  }
}

export interface DaVinciTileProps {
  readonly tile: DaVinciObservedTile
  readonly size?: CardSize
  readonly className?: string
  readonly selected?: boolean
  readonly onSelect?: (next: boolean) => void
  readonly draggable?: boolean
  readonly dragSnapToOrigin?: boolean
  readonly layoutId?: string
  readonly onDragStart?: (event: CardDragEvent) => void
  readonly onDragMove?: (event: CardDragEvent) => void
  readonly onDragRelease?: (event: CardDragEvent) => void
  /** 已被看穿的牌压一块「门板」，提示这张牌的数值已经公开。 */
  readonly burned?: boolean
  /** 轻轻放大缩小，提示这张牌现在可以被点选。 */
  readonly pulse?: boolean
  /** 上一次猜牌涉及的牌，用描边标出。 */
  readonly spotlight?: DaVinciSpotlightTone | null
}

/**
 * 达芬奇密码单张牌：复用通用卡牌的翻面、选中抬起、拖拽与放大预览。
 * 暗牌使用显色牌背（黑牌白牌各一色 + 中央 >），公开的牌翻面并压暗。
 */
export function DaVinciTile({
  tile,
  size = 'sm',
  className,
  selected,
  onSelect,
  draggable = false,
  dragSnapToOrigin,
  layoutId,
  onDragStart,
  onDragMove,
  onDragRelease,
  burned = false,
  pulse = false,
  spotlight = null,
}: DaVinciTileProps) {
  const faceUp = !tile.hidden

  return (
    <motion.div
      // 包装层必须收缩到卡牌自身宽度：门板与描边都用 inset 定位，
      // 若跟随槽位宽度（牌行重叠时会变窄），阴影就会比牌小一圈。
      className={cn('relative w-fit', className)}
      initial={false}
      animate={pulse ? { scale: [1, 1.045, 1] } : { scale: 1 }}
      transition={
        pulse
          ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
          : { duration: motionTokens.duration.quick, ease: motionTokens.ease.out }
      }
    >
      <PlayingCard
        id={tile.id}
        face={faceOf(tile)}
        size={size}
        faceUp={faceUp}
        selected={selected}
        onSelect={onSelect}
        draggable={draggable}
        dragSnapToOrigin={dragSnapToOrigin}
        layoutId={layoutId}
        onDragStart={onDragStart}
        onDragMove={onDragMove}
        onDragRelease={onDragRelease}
        inspectable={faceUp}
        ariaLabel={tileLabel(tile)}
        back={tile.color === null ? undefined : <DaVinciTileBack color={tile.color} />}
      />
      {burned ? <BurnPanel /> : null}
      {spotlight !== null ? <SpotlightFrame tone={spotlight} /> : null}
    </motion.div>
  )
}

function BurnPanel() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[7%] border border-[color-mix(in_srgb,var(--text-primary)_45%,transparent)] bg-[color-mix(in_srgb,var(--text-primary)_32%,transparent)]"
    />
  )
}

function SpotlightFrame({ tone }: { readonly tone: DaVinciSpotlightTone }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={motionTokens.transition.emphasis}
      className={cn(
        'pointer-events-none absolute -inset-1 rounded-[12px] border-2',
        tone === 'hit'
          ? 'border-[var(--color-green)]'
          : 'border-[var(--color-danger)]',
      )}
    />
  )
}