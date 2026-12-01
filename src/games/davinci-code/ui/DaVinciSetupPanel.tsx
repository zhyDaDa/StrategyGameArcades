import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export interface DaVinciSetupPanelProps {
  readonly hasJoker: boolean
  readonly onConfirm: () => void
}

/**
 * 摆牌阶段的右侧控件：计时器 + 确认按钮并排居中。
 * 计时器在挂载时开始走秒，摆牌结束（组件卸载）即停。
 */
export function DaVinciSetupPanel({ hasJoker, onConfirm }: DaVinciSetupPanelProps) {
  const seconds = useElapsedSeconds()

  return (
    <div className="my-auto flex flex-col items-center gap-4 rounded-xl border bg-card p-5 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground">摆牌阶段</p>
      <div className="flex items-center gap-4">
        <span className="flex items-baseline gap-1" aria-label={`摆牌已用时 ${seconds} 秒`}>
          <span className="text-3xl leading-none font-semibold tabular-nums">{seconds}</span>
          <span className="text-xs text-muted-foreground">秒</span>
        </span>
        <Button onClick={onConfirm}>确认摆放牌</Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {hasJoker ? '拖动鬼牌，放到合适的缝隙。' : '手牌已经排好，确认后开始对局。'}
      </p>
    </div>
  )
}

function useElapsedSeconds(): number {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const startedAt = performance.now()
    const id = window.setInterval(() => {
      setSeconds(Math.floor((performance.now() - startedAt) / 1000))
    }, 250)
    return () => window.clearInterval(id)
  }, [])

  return seconds
}