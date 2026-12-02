import { useState } from 'react'
import { Button } from '@/components/ui/button'

export interface UnoActionBarProps {
  readonly finished: boolean
  readonly onRestart: () => void
  readonly onBackToConfig: () => void
}

export function UnoActionBar({ finished, onRestart, onBackToConfig }: UnoActionBarProps) {
  const [confirmRestart, setConfirmRestart] = useState(false)

  if (confirmRestart) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border p-3">
        <p className="text-sm">确认重开？当前牌局会清空并重新发牌。</p>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              setConfirmRestart(false)
              onRestart()
            }}
          >
            确认
          </Button>
          <Button variant="outline" onClick={() => setConfirmRestart(false)}>
            取消
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {finished ? (
        <Button onClick={onRestart}>再来一局</Button>
      ) : (
        <Button variant="ghost" onClick={() => setConfirmRestart(true)}>
          重开本局
        </Button>
      )}
      <Button variant="ghost" onClick={onBackToConfig}>
        返回配置
      </Button>
    </div>
  )
}