import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { useCardInspectPreference } from '@/presentation/card-inspect'
import { motionTokens } from '@/presentation/motion/tokens'
import { cn } from '@/shared/utils/cn'
import { useCardDragArea } from './card-drag-context'
import { CardInspectOverlay } from './CardInspectOverlay'
import { PlayingCardBack } from './PlayingCardBack'
import { PlayingCardFace } from './PlayingCardFace'
import {
  CARD_SIZE_CLASS,
  cardFaceTitle,
  type CardBackLevel,
  type CardFace,
  type CardSize,
} from './playing-card'

const PRESS_INSPECT_DELAY = 460
const PRESS_MOVE_TOLERANCE = 10
const SELECTED_LIFT = -10

const BRACKET_CLASS = {
  topLeft: 'left-0 top-0 rounded-tl-[3px] border-t-2 border-l-2',
  topRight: 'top-0 right-0 rounded-tr-[3px] border-t-2 border-r-2',
  bottomLeft: 'bottom-0 left-0 rounded-bl-[3px] border-b-2 border-l-2',
  bottomRight: 'right-0 bottom-0 rounded-br-[3px] border-r-2 border-b-2',
} as const

type BracketCorner = keyof typeof BRACKET_CLASS

const BRACKET_CORNERS = Object.keys(BRACKET_CLASS) as readonly BracketCorner[]

/** 卡牌拖拽中的指针事件；point 为 Motion 提供的页面坐标。 */
export interface CardDragEvent {
  readonly cardId: string
  readonly point: { readonly x: number; readonly y: number }
}

export interface PlayingCardProps {
  readonly id: string
  readonly face: CardFace
  readonly size?: CardSize
  readonly className?: string
  /** 牌背等级，用于成长牌背面的同心圆环。 */
  readonly backLevel?: CardBackLevel
  /** 灰色蒙版不透明度（0–1）：表达不可用 / 已消耗，牌本身保持完整轮廓。 */
  readonly veil?: number
  readonly faceUp?: boolean
  readonly defaultFaceUp?: boolean
  readonly flippable?: boolean
  readonly onFlip?: (faceUp: boolean) => void
  readonly selected?: boolean
  readonly onSelect?: (selected: boolean) => void
  readonly draggable?: boolean
  /** 拖拽结束是否自带弹回原位；交给调用方接管落点动画时传 false。 */
  readonly dragSnapToOrigin?: boolean
  readonly dealFrom?: {
    readonly x?: number
    readonly y?: number
    readonly rotate?: number
  }
  readonly dealDelay?: number
  readonly inspectable?: boolean
  readonly ariaLabel?: string
  /** 自定义牌背；不传则使用通用花色牌背。用于需要公开颜色或特殊记号的游戏。 */
  readonly back?: ReactNode
  /** 拖拽开始时的指针位置；用于在拖拽一开始就打开落点预览。 */
  readonly onDragStart?: (event: CardDragEvent) => void
  /** 拖拽过程中的指针移动，供自定义落点 / 插入预览使用。 */
  readonly onDragMove?: (event: CardDragEvent) => void
  /** 拖拽结束时的指针位置；调用方据此决定是否落牌。 */
  readonly onDragRelease?: (event: CardDragEvent) => void
  /** 跨容器移动时与目标卡牌共用，交给 Motion 做位置过渡。 */
  readonly layoutId?: string
}

/**
 * 通用卡牌：牌面排版、翻面、选中抬起、悬停 / 长按放大、拖拽与发牌入场。
 * 组件不读取任何游戏状态，选中、朝上与落点全部由调用方控制。
 */
export function PlayingCard({
  id,
  face,
  size = 'md',
  className,
  backLevel = 0,
  veil,
  faceUp,
  defaultFaceUp = true,
  flippable = false,
  onFlip,
  selected,
  onSelect,
  draggable = false,
  dragSnapToOrigin = true,
  dealFrom,
  dealDelay = 0,
  inspectable = false,
  ariaLabel,
  back,
  onDragStart,
  onDragMove,
  onDragRelease,
  layoutId,
}: PlayingCardProps) {
  const dragArea = useCardDragArea()
  const inspectPreference = useCardInspectPreference()
  const rootRef = useRef<HTMLDivElement>(null)
  const [internalFaceUp, setInternalFaceUp] = useState(defaultFaceUp)
  const [inspectOpen, setInspectOpen] = useState(false)
  const [inspectAnchor, setInspectAnchor] = useState<DOMRect | null>(null)
  const [dragging, setDragging] = useState(false)
  const inspectTimer = useRef<number | null>(null)
  const pressOrigin = useRef<{ readonly x: number; readonly y: number } | null>(null)
  const draggedRef = useRef(false)

  const isControlled = faceUp !== undefined
  const resolvedFaceUp = isControlled ? faceUp : internalFaceUp
  const keyboardInteractive = onSelect !== undefined || flippable
  const interactive =
    keyboardInteractive || inspectable || draggable
  const resolvedLabel = ariaLabel ?? cardFaceTitle(face)
  const isSelected = selected === true

  useEffect(() => {
    return () => {
      if (inspectTimer.current !== null) {
        window.clearTimeout(inspectTimer.current)
      }
    }
  }, [])

  function clearInspectTimer() {
    if (inspectTimer.current !== null) {
      window.clearTimeout(inspectTimer.current)
      inspectTimer.current = null
    }
  }

  function openInspect() {
    clearInspectTimer()
    const rect = rootRef.current?.getBoundingClientRect()

    if (rect !== undefined) {
      setInspectAnchor(rect)
    }

    setInspectOpen(true)
  }

  function scheduleInspect(delay: number) {
    clearInspectTimer()
    inspectTimer.current = window.setTimeout(() => {
      inspectTimer.current = null
      openInspect()
    }, delay)
  }

  function flip() {
    const next = !resolvedFaceUp

    if (!isControlled) {
      setInternalFaceUp(next)
    }

    onFlip?.(next)
  }

  function handleSelect() {
    if (onSelect === undefined) {
      return
    }

    onSelect(!isSelected)
  }

  function handleClick() {
    if (draggedRef.current) {
      draggedRef.current = false
      return
    }

    handleSelect()
  }

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (
      !inspectable ||
      dragging ||
      inspectPreference.mode !== 'auto' ||
      event.pointerType !== 'mouse'
    ) {
      return
    }

    scheduleInspect(inspectPreference.hoverDelayMs)
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') {
      return
    }

    clearInspectTimer()
    setInspectOpen(false)
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!inspectable || event.pointerType !== 'touch') {
      return
    }

    pressOrigin.current = { x: event.clientX, y: event.clientY }
    scheduleInspect(PRESS_INSPECT_DELAY)
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const origin = pressOrigin.current

    if (origin === null) {
      return
    }

    const moved = Math.hypot(event.clientX - origin.x, event.clientY - origin.y)

    if (moved > PRESS_MOVE_TOLERANCE) {
      clearInspectTimer()
      pressOrigin.current = null
    }
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    clearInspectTimer()
    pressOrigin.current = null

    if (event.pointerType === 'touch') {
      setInspectOpen(false)
    }
  }

  const dealInitial =
    dealFrom === undefined
      ? false
      : {
          x: dealFrom.x ?? 0,
          y: dealFrom.y ?? 0,
          rotate: dealFrom.rotate ?? 0,
          opacity: 0,
        }
  const dealAnimate =
    dealFrom === undefined
      ? undefined
      : { x: 0, y: 0, rotate: 0, opacity: 1 }
  const dealTransition =
    dealFrom === undefined
      ? undefined
      : { ...motionTokens.transition.deal, delay: dealDelay }

  return (
    // 卡牌的抬起 / 翻面 / 发牌是桌游核心反馈，局内即使系统减少动态也必须可见。
    <MotionConfig reducedMotion="never">
      <motion.div
        data-card-id={id}
        ref={rootRef}
        layout={layoutId !== undefined}
        layoutId={layoutId}
        drag={draggable}
        dragSnapToOrigin={draggable && dragSnapToOrigin}
        dragMomentum={false}
        dragElastic={0.08}
        initial={dealInitial}
        animate={dealAnimate}
        transition={dealTransition}
        whileDrag={draggable ? { zIndex: 60, scale: 1.06, rotate: 2 } : undefined}
        onDragStart={(_event, info) => {
          clearInspectTimer()
          setInspectOpen(false)
          setDragging(true)
          draggedRef.current = true

          if (draggable) {
            dragArea?.startDrag(id)
            onDragStart?.({ cardId: id, point: info.point })
          }
        }}
        onDrag={(_event, info) => {
          if (draggable) {
            dragArea?.updateDrag(id, info.point)
            onDragMove?.({ cardId: id, point: info.point })
          }
        }}
        onDragEnd={(_event, info) => {
          setDragging(false)

          if (draggable) {
            dragArea?.endDrag(id, info.point)
            onDragRelease?.({ cardId: id, point: info.point })
          }

          window.setTimeout(() => {
            draggedRef.current = false
          }, 0)
        }}
        onClick={handleClick}
        onDoubleClick={(event) => {
          if (inspectable && inspectPreference.mode === 'double-click') {
            event.preventDefault()
            if (inspectOpen) {
              setInspectOpen(false)
            } else {
              openInspect()
            }
            return
          }

          if (!flippable) {
            return
          }

          event.preventDefault()
          flip()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            if (onSelect !== undefined) {
              event.preventDefault()
              handleSelect()
            } else if (flippable) {
              event.preventDefault()
              flip()
            }
          } else if ((event.key === 'f' || event.key === 'F') && flippable) {
            event.preventDefault()
            flip()
          }
        }}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onContextMenu={inspectable ? (event) => event.preventDefault() : undefined}
        role={keyboardInteractive ? 'button' : undefined}
        tabIndex={keyboardInteractive ? 0 : undefined}
        aria-label={interactive ? resolvedLabel : undefined}
        aria-pressed={onSelect === undefined ? undefined : isSelected}
        className={cn(
          'group/card @container relative rounded-[7%] outline-none select-none [perspective:1000px]',
          CARD_SIZE_CLASS[size],
          interactive && 'cursor-pointer',
          keyboardInteractive &&
            'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          draggable && 'touch-none hover:z-20',
          dragging && 'z-50',
          className,
        )}
      >
        <motion.div
          className="relative [transform-style:preserve-3d]"
          animate={{
            y: isSelected ? SELECTED_LIFT : 0,
            scale: isSelected ? 1.015 : 1,
          }}
          whileHover={
            interactive && !dragging
              ? { scale: isSelected ? 1.045 : 1.03 }
              : undefined
          }
          transition={motionTokens.spring.lift}
        >
          <motion.div
            className="relative aspect-[5/7] w-full [transform-style:preserve-3d]"
            initial={false}
            animate={{ rotateY: resolvedFaceUp ? 0 : 180 }}
            transition={motionTokens.transition.flip}
          >
            <div
              className={cn(
                'absolute inset-0 rounded-[7%] [backface-visibility:hidden]',
                isSelected ? 'shadow-2xl' : 'shadow-md',
              )}
            >
              <PlayingCardFace face={face} />
            </div>
            <div
              className={cn(
                'absolute inset-0 rounded-[7%] [transform:rotateY(180deg)] [backface-visibility:hidden]',
                back !== undefined && (isSelected ? 'shadow-2xl' : 'shadow-md'),
              )}
            >
              {back ?? (
                <PlayingCardBack
                  level={backLevel}
                  className={isSelected ? 'shadow-2xl' : 'shadow-md'}
                />
              )}
            </div>
          </motion.div>

          <CardVeil opacity={veil} />
          <SelectionFrame selected={isSelected} />
        </motion.div>

        <CardInspectOverlay
          open={inspectOpen}
          face={face}
          faceUp={resolvedFaceUp}
          backLevel={backLevel}
          anchor={inspectAnchor}
        />
      </motion.div>
    </MotionConfig>
  )
}

/** 压在牌面上的灰色蒙版：只改变覆盖层的不透明度，不拖累牌与牌之间的重叠。 */
function CardVeil({ opacity }: { readonly opacity: number | undefined }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={false}
      animate={{ opacity: opacity ?? 0 }}
      transition={{ duration: motionTokens.duration.quick, ease: motionTokens.ease.out }}
      className="pointer-events-none absolute inset-0 rounded-[7%] bg-[var(--text-primary)]"
    />
  )
}

function SelectionFrame({ selected }: { readonly selected: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute -inset-2"
      initial={false}
      animate={{ opacity: selected ? 1 : 0, scale: selected ? 1 : 0.94 }}
      transition={motionTokens.transition.emphasis}
    >
      {BRACKET_CORNERS.map((corner) => (
        <span
          key={corner}
          className={cn(
            'absolute size-3 border-[var(--card-select)]',
            BRACKET_CLASS[corner],
          )}
        />
      ))}
    </motion.span>
  )
}