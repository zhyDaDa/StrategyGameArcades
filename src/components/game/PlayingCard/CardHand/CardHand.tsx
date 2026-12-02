import {
  Fragment,
  useCallback,
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'
import { motion } from 'motion/react'
import { motionTokens } from '@/presentation/motion/tokens'
import { cn } from '@/shared/utils/cn'
import { PlayingCard, type CardDragEvent } from '../PlayingCard'
import type { CardFace, CardSize } from '../playing-card'
import {
  CARD_HAND_FALLBACK_WIDTH,
  CARD_HAND_GAP,
  cardHandHeight,
  resolveCardHandStep,
  resolveCardHandTilt,
} from './card-hand-layout'
import { useCardHandMetrics } from './useCardHandMetrics'

export interface CardHandItem {
  readonly id: string
  readonly face: CardFace
  readonly faceUp?: boolean
  readonly back?: ReactNode
  readonly ariaLabel?: string
  readonly inspectable?: boolean
  readonly selected?: boolean
  readonly onSelect?: (selected: boolean) => void
  readonly draggable?: boolean
  readonly dragSnapToOrigin?: boolean
  /** 跨容器移动时与目标卡牌共用，交给 Motion 做位置过渡。 */
  readonly layoutId?: string
  /** 叠在牌面上的游戏专属视觉，例如已公开的门板、猜牌描边。 */
  readonly overlay?: ReactNode
  /** 轻轻缩放脉冲，提示这张牌现在可以被点选。 */
  readonly pulse?: boolean
  /** 降低不透明度，表示当前不可用。 */
  readonly muted?: boolean
}

/** 一次落牌后，卡片从释放位置飞回槽位的起点偏移（页面坐标）。 */
export interface CardHandDropSettle {
  readonly token: number
  readonly dx: number
  readonly dy: number
}

export interface CardHandProps {
  readonly items: readonly CardHandItem[]
  readonly size?: CardSize
  /** 默认整齐；false 时按索引轻微倾斜并上下错落。 */
  readonly neat?: boolean
  readonly className?: string
  readonly ariaLabel?: string
  readonly empty?: ReactNode
  /** 从牌堆滑入手中的起点偏移；只影响新挂载的牌。 */
  readonly dealFrom?: { readonly x?: number; readonly y?: number; readonly rotate?: number }
  /** 相邻两张牌的入场延迟差。 */
  readonly dealDelayStep?: number
  /** 拖拽插入预览：在该缝隙多出一个空槽。 */
  readonly hoverGapIndex?: number | null
  /** 正被拖出的牌：占位收缩为 0，卡片本身停在原槽位左缘。 */
  readonly draggingCardId?: string | null
  /** 已落定的牌：从释放位置飞回槽位的起点偏移，按牌 ID 记住上一次落点。 */
  readonly dropSettles?: Readonly<Record<string, CardHandDropSettle>>
  readonly onDropSettleComplete?: (itemId: string) => void
  readonly onDragStart?: (event: CardDragEvent) => void
  readonly onDragMove?: (event: CardDragEvent) => void
  readonly onDragRelease?: (event: CardDragEvent) => void
  /** 供外部冻结拖拽几何；不传则由组件内部自用。 */
  readonly containerRef?: RefObject<HTMLDivElement | null>
}

/**
 * 单行手牌：容器宽度自行量取，按牌数压缩相邻牌间距（可为负）而不是换行。
 * 支持整齐 / 错落两种排布、发牌入场、拖拽中让位与拖入预览。
 */
export function CardHand({
  items,
  size = 'md',
  neat = true,
  className,
  ariaLabel,
  empty,
  dealFrom,
  dealDelayStep = 0.04,
  hoverGapIndex = null,
  draggingCardId = null,
  dropSettles,
  onDropSettleComplete,
  onDragStart,
  onDragMove,
  onDragRelease,
  containerRef,
}: CardHandProps) {
  const localRef = useRef<HTMLDivElement | null>(null)
  const assignRef = useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node
      if (containerRef !== undefined) {
        containerRef.current = node
      }
    },
    [containerRef],
  )

  const revision = `${size}:${items.length}:${neat ? 'neat' : 'fan'}`
  const { availableWidth, cardWidth } = useCardHandMetrics(
    localRef,
    CARD_HAND_FALLBACK_WIDTH[size],
    revision,
  )

  const previewOpen = items.length > 0 && hoverGapIndex !== null
  const collapsed = items.length > 0 && draggingCardId !== null
  const slotCount = Math.max(
    1,
    items.length + (previewOpen ? 1 : 0) - (collapsed ? 1 : 0),
  )
  const step =
    availableWidth === null
      ? cardWidth + CARD_HAND_GAP
      : resolveCardHandStep(availableWidth, slotCount, cardWidth)
  /** 最后一张牌的槽位只让出一段 step，剩余牌宽靠这截尾衬补回，保证整排恰好填满。 */
  const tail = Math.max(0, cardWidth - step)
  const height = cardHandHeight(cardWidth)

  const handStyle = {
    '--hand-step': `${step}px`,
    '--hand-tail': `${tail}px`,
    '--hand-height': `${height}px`,
  } as CSSProperties

  if (items.length === 0) {
    return (
      <div ref={assignRef} aria-label={ariaLabel} className={cn('flex justify-center px-3', className)}>
        {empty}
      </div>
    )
  }

  return (
    /*
     * 不套滚动容器：拖拽和落牌的卡片要能越出这一排，overflow-x 会让竖向移动
     * 也被裁掉。牌数超过宽度时不换行、不滚动，而是按可用宽度压缩 --hand-step。
     */
    <div
      ref={assignRef}
      aria-label={ariaLabel}
      style={handStyle}
      className={cn('flex items-center justify-center px-3', className)}
    >
      {items.map((item, index) => {
        const settle = dropSettles?.[item.id]
        const dragging = item.id === draggingCardId
        const tilt = neat ? undefined : resolveCardHandTilt(index, items.length)

        return (
          <Fragment key={item.id}>
            <GapSpacer active={hoverGapIndex === index} />
            {/*
             * 槽位宽度是动态步进；卡片本身保持完整牌宽，重叠时向右侧压住下一张。
             * 落定后槽位以 token 为 key 重挂，再由这一层从「释放位置与槽位的差」弹回 0。
             */}
            <motion.div
              key={settle === undefined ? 'slot' : `settle-${settle.token}`}
              initial={settle === undefined ? false : { x: settle.dx, y: settle.dy }}
              animate={{ x: 0, y: 0 }}
              transition={motionTokens.spring.lift}
              onAnimationComplete={
                settle === undefined ? undefined : () => onDropSettleComplete?.(item.id)
              }
              className={cn(
                'relative h-(--hand-height) shrink-0 transition-[width] duration-150 ease-out',
                dragging ? 'w-0' : 'w-(--hand-step)',
              )}
            >
              <div
                style={
                  tilt === undefined
                    ? undefined
                    : { transform: `translateY(${tilt.lift}px) rotate(${tilt.rotate}deg)` }
                }
                className={cn(
                  'relative w-fit transition-transform duration-300 ease-out',
                  'hover:z-20',
                  item.muted === true && 'opacity-50',
                  dragging && 'absolute top-0 left-0',
                )}
              >
                <motion.div
                  className="relative w-fit"
                  initial={false}
                  animate={item.pulse === true ? { scale: [1, 1.045, 1] } : { scale: 1 }}
                  transition={
                    item.pulse === true
                      ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: motionTokens.duration.quick, ease: motionTokens.ease.out }
                  }
                >
                  <PlayingCard
                    id={item.id}
                    face={item.face}
                    size={size}
                    faceUp={item.faceUp}
                    back={item.back}
                    ariaLabel={item.ariaLabel}
                    inspectable={item.inspectable}
                    selected={item.selected}
                    onSelect={item.onSelect}
                    draggable={item.draggable === true}
                    dragSnapToOrigin={item.dragSnapToOrigin}
                    layoutId={settle === undefined ? item.layoutId : undefined}
                    dealFrom={dealFrom}
                    dealDelay={dealFrom === undefined ? 0 : Math.min(index, 8) * dealDelayStep}
                    onDragStart={onDragStart}
                    onDragMove={onDragMove}
                    onDragRelease={onDragRelease}
                  />
                  {item.overlay}
                </motion.div>
              </div>
            </motion.div>
          </Fragment>
        )
      })}
      <GapSpacer active={hoverGapIndex === items.length} />
      <span aria-hidden="true" className="h-(--hand-height) w-(--hand-tail) shrink-0" />
    </div>
  )
}

/** 插入预览：静止宽度为 0，悬停到该缝隙时撑开到一个步进宽。 */
function GapSpacer({ active }: { readonly active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'h-(--hand-height) shrink-0 overflow-hidden rounded-lg transition-[width,background-color] duration-150 ease-out',
        active
          ? 'w-(--hand-step) bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)]'
          : 'w-0 bg-transparent',
      )}
    />
  )
}