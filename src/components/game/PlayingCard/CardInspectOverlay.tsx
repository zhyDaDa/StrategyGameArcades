import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { createPortal } from 'react-dom'
import { motionTokens } from '@/presentation/motion/tokens'
import { PlayingCardBack } from './PlayingCardBack'
import { PlayingCardFace } from './PlayingCardFace'
import type { CardFace } from './playing-card'

const PREVIEW_MAX_WIDTH = 320
const PREVIEW_VIEWPORT_MARGIN = 12
const PREVIEW_GAP = 16

export interface CardInspectOverlayProps {
  readonly open: boolean
  readonly face: CardFace
  readonly faceUp: boolean
  /** 触发预览的卡牌位置；用于把放大牌贴在它旁边。 */
  readonly anchor: DOMRect | null
}

/**
 * 放大预览：无遮罩、不接收指针事件，鼠标可以继续停在原卡上，
 * 触屏则按住查看、松手收起。牌背朝上时只显示牌背，避免泄漏隐藏信息。
 */
export function CardInspectOverlay({
  open,
  face,
  faceUp,
  anchor,
}: CardInspectOverlayProps) {
  const position = resolvePreviewPosition(anchor)

  return createPortal(
    <MotionConfig reducedMotion="never">
      <AnimatePresence>
        {open ? (
          <motion.div
            aria-hidden="true"
            // 预览坐标随卡牌位置动态计算，无法用静态 Tailwind 类表达。
            style={{ left: position.left, top: position.top, width: position.width }}
            className="pointer-events-none fixed z-[90]"
            initial={{ opacity: 0, scale: 0.86, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 6 }}
            transition={motionTokens.transition.deal}
          >
            <div className="@container relative aspect-[5/7] w-full">
              {faceUp ? (
                <PlayingCardFace face={face} className="rounded-[7%] shadow-2xl" />
              ) : (
                <PlayingCardBack className="rounded-[7%] shadow-2xl" />
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  )
}

interface PreviewPosition {
  readonly left: number
  readonly top: number
  readonly width: number
}

function resolvePreviewPosition(anchor: DOMRect | null): PreviewPosition {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const width = Math.min(PREVIEW_MAX_WIDTH, viewportWidth * 0.78)
  const height = width * 1.4

  if (anchor === null) {
    return {
      left: (viewportWidth - width) / 2,
      top: (viewportHeight - height) / 2,
      width,
    }
  }

  const rightSide = anchor.right + PREVIEW_GAP
  const leftSide = anchor.left - width - PREVIEW_GAP

  let left =
    rightSide + width <= viewportWidth - PREVIEW_VIEWPORT_MARGIN
      ? rightSide
      : leftSide

  if (left < PREVIEW_VIEWPORT_MARGIN) {
    left = (viewportWidth - width) / 2
  }

  const centeredTop = anchor.top + anchor.height / 2 - height / 2
  const top = clamp(
    centeredTop,
    PREVIEW_VIEWPORT_MARGIN,
    viewportHeight - height - PREVIEW_VIEWPORT_MARGIN,
  )

  return { left, top, width }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}