import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { motionTokens } from '@/presentation/motion/tokens'
import { cn } from '@/shared/utils/cn'
import { useCardDragArea } from './card-drag-context'

export interface PlayingCardSlotProps {
  readonly id: string
  readonly label?: string
  readonly accepts?: (cardId: string) => boolean
  readonly className?: string
  readonly children?: ReactNode
}

/**
 * 卡牌槽位。空槽只负责提示位置；拖拽中的牌进入且被接受时，
 * 边框、底色和缩放会同时响应，明确告诉用户“这里能放”。
 */
export function PlayingCardSlot({
  id,
  label,
  accepts,
  className,
  children,
}: PlayingCardSlotProps) {
  const dragArea = useCardDragArea()
  const elementRef = useRef<HTMLDivElement>(null)
  const acceptsRef = useRef(accepts)

  useEffect(() => {
    acceptsRef.current = accepts
  }, [accepts])

  useEffect(() => {
    const element = elementRef.current

    if (dragArea === null || element === null) {
      return undefined
    }

    return dragArea.registerSlot(id, element, acceptsRef)
  }, [dragArea, id])

  const hovered = dragArea?.hoveredSlotId === id

  return (
    // 槽位高亮属于核心拖放反馈，即使系统开启减少动态也保留轻微缩放。
    <MotionConfig reducedMotion="never">
      <motion.div
        ref={elementRef}
        data-card-slot={id}
        animate={{ scale: hovered ? 1.02 : 1 }}
        transition={motionTokens.spring.lift}
        className={cn(
          'relative flex items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 p-2 transition-colors',
          hovered &&
            'border-solid border-[var(--card-select)] bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)] shadow-lg',
          className,
        )}
      >
        {children ?? (
          <span
            className={cn(
              'px-2 text-center text-xs leading-relaxed tracking-wide',
              hovered ? 'text-[var(--card-select)]' : 'text-muted-foreground',
            )}
          >
            {label ?? '卡牌槽位'}
          </span>
        )}
        {hovered ? (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-xl ring-2 ring-[var(--card-select)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        ) : null}
      </motion.div>
    </MotionConfig>
  )
}