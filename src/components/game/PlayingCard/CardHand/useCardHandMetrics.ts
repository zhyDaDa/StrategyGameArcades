/* eslint-disable react-hooks/set-state-in-effect -- 量取 DOM 宽度并回写状态就是这个 hook 的职责 */
import { useLayoutEffect, useState, type RefObject } from 'react'

export interface CardHandMetrics {
  /** 手牌内容区宽度（已扣掉左右内边距）；首帧尚未测量时为 null。 */
  readonly availableWidth: number | null
  readonly cardWidth: number
}

/**
 * 观察手牌容器的可用宽度与首张牌的实际宽度。
 * 调用方不需要传容器宽度，也不要把 Tailwind 尺寸在游戏里再抄一份。
 * revision 用于牌数 / 尺寸变化时重新量取（ResizeObserver 只观察容器本身）。
 */
export function useCardHandMetrics(
  containerRef: RefObject<HTMLDivElement | null>,
  fallbackCardWidth: number,
  revision: string,
): CardHandMetrics {
  const [metrics, setMetrics] = useState<CardHandMetrics>({
    availableWidth: null,
    cardWidth: fallbackCardWidth,
  })

  useLayoutEffect(() => {
    const node = containerRef.current
    if (node === null) {
      return
    }

    function measure() {
      if (node === null) {
        return
      }
      const style = window.getComputedStyle(node)
      const paddingLeft = Number.parseFloat(style.paddingLeft) || 0
      const paddingRight = Number.parseFloat(style.paddingRight) || 0
      const availableWidth = Math.max(0, node.clientWidth - paddingLeft - paddingRight)
      const card = node.querySelector<HTMLElement>('[data-card-id]')
      const cardWidth = card?.offsetWidth ?? fallbackCardWidth
      setMetrics((current) =>
        current.availableWidth === availableWidth && current.cardWidth === cardWidth
          ? current
          : { availableWidth, cardWidth },
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [containerRef, fallbackCardWidth, revision])

  return metrics
}