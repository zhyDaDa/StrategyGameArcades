import type { ReactNode } from 'react'
import type { MatchSeatEntry } from '@/components/game/MatchSeatSetup/MatchSeatSetup'
import { MultiSeatMatchConfigView } from '@/components/game/MultiSeatMatchConfig/MultiSeatMatchConfig'
import type { AiGameTestContext } from '@/presentation/match-setup/ai-test-context'
import type { SeatMatchConfig } from '@/presentation/match-setup/types'

export interface TwoSeatMatchConfigViewProps<S extends string> {
  /** 页面标题区；由配置路由传入，随整页一起翻走。 */
  readonly header: ReactNode
  readonly seats: readonly [MatchSeatEntry<S>, MatchSeatEntry<S>]
  readonly rulesSummary: string
  /** 当前游戏给 AI 配置用的真实样例局面。 */
  readonly testContext: AiGameTestContext
  readonly onStart: (config: SeatMatchConfig<S>) => void
}

/**
 * 双席位对局配置：固定两个席位，其余流程与多席位配置完全一致。
 * 保留这个入口，避免所有双人游戏都去关心通用配置组件的人数参数。
 */
export function TwoSeatMatchConfigView<S extends string>({
  header,
  seats,
  rulesSummary,
  testContext,
  onStart,
}: TwoSeatMatchConfigViewProps<S>) {
  return (
    <MultiSeatMatchConfigView<S>
      header={header}
      seats={seats}
      minSeats={2}
      maxSeats={2}
      defaultSeatCount={2}
      rulesSummary={rulesSummary}
      testContext={testContext}
      onStart={onStart}
    />
  )
}