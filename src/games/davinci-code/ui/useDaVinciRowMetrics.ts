/* eslint-disable react-hooks/set-state-in-effect -- 量取 DOM 宽度并回写状态就是这个 hook 的职责 */
import { useLayoutEffect, useState, type RefObject } from 'react'
import { DAVINCI_ROW_PADDING, DAVINCI_TILE_WIDTH } from './davinci-row-layout'

export interface DaVinciRowMetrics {
  /** 牌行内容区宽度（已扣掉左右内边距）；首帧尚未测量时为 null。 */
  readonly availableWidth: number | null
  readonly cardWidth: number
}

/**
 * 观察牌行容器的可用宽度与首张牌的实际宽度。
 * 牌宽由通用卡牌决定，这里直接量出来，避免把 Tailwind 尺寸在游戏里再抄一份。
 */
export function useDaVinciRowMetrics(
  containerRef: RefObject<HTMLDivElement | null>,
): DaVinciRowMetrics {
  const [metrics, setMetrics] = useState<DaVinciRowMetrics>({
    availableWidth: null,
    cardWidth: DAVINCI_TILE_WIDTH,
  })

  useLayoutEffect(() => {
    const node = containerRef.current
    if (node === null) {
      return
    }

    function measure() {
      const availableWidth = node.clientWidth - DAVINCI_ROW_PADDING * 2
      const card = node.querySelector<HTMLElement>('[data-card-id]')
      const cardWidth = card?.offsetWidth ?? DAVINCI_TILE_WIDTH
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
  }, [containerRef])

  return metrics
}