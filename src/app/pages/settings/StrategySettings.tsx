import { useReducer } from 'react'
import { Button } from '@/components/ui/button'
import {
  clearAllStrategies,
  countStrategies,
} from '@/presentation/ai/strategy-library'
import { SettingsSectionHeader } from './SettingsSectionHeader'

export function StrategySettings() {
  const [, refreshStrategies] = useReducer((value: number) => value + 1, 0)
  const strategyCount = countStrategies()

  return (
    <section className="flex flex-col gap-4">
      <SettingsSectionHeader
        title="本地策略库"
        description={`当前保存了 ${strategyCount} 条 JavaScript 策略，只在本机 localStorage 中。`}
      />
      <div>
        <Button
          variant="outline"
          disabled={strategyCount === 0}
          onClick={() => {
            if (window.confirm('清空本地策略库？此操作不可撤销。')) {
              clearAllStrategies()
              refreshStrategies()
            }
          }}
        >
          清空本地策略库
        </Button>
      </div>
    </section>
  )
}