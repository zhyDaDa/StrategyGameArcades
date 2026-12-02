import { useMemo, type ReactNode } from 'react'
import type { MatchSeatEntry } from '@/components/game/MatchSeatSetup/MatchSeatSetup'
import { MultiSeatMatchConfigView } from '@/components/game/MultiSeatMatchConfig/MultiSeatMatchConfig'
import { PlayerBadge } from '@/components/game/PlayerBadge/PlayerBadge'
import {
  createAiTestPosition,
  type AiGameTestContext,
} from '@/presentation/match-setup/ai-test-context'
import { UNO_MAX_PLAYERS, UNO_MIN_PLAYERS, UNO_SEATS, type UnoSeat } from '../domain/types'
import { UnoGame } from '../domain/UnoGame'
import { UNO_SEAT_INDEX, unoSeatPlayerMeta } from '../seat-meta'
import { UNO_RULES_SUMMARY, type UnoMatchConfig } from './match-config'

export interface UnoConfigViewProps {
  readonly header: ReactNode
  readonly onStart: (payload: { readonly config: UnoMatchConfig; readonly save: string }) => void
}

const SEATS: readonly MatchSeatEntry<UnoSeat>[] = UNO_SEATS.map((id) => {
  const meta = unoSeatPlayerMeta(id)
  return {
    id,
    label: `玩家 ${UNO_SEAT_INDEX[id]}`,
    hint:
      id === 'p1'
        ? '先手 · 默认房主'
        : `第 ${UNO_SEAT_INDEX[id]} 位行动`,
    badge: <PlayerBadge symbol={meta.symbol} color={meta.color} />,
  }
})

export function UnoConfigView({ header, onStart }: UnoConfigViewProps) {
  const testContext = useMemo<AiGameTestContext>(() => {
    // 用六席位样例局面，保证玩家 3–6 的 AI 配置也能拿到真实测试位置。
    const game = new UnoGame(UNO_SEATS, 1)
    const initial = game.createInitialState()
    return {
      gameId: 'uno',
      gameName: 'UNO',
      rulesSummary: UNO_RULES_SUMMARY,
      parseAction: (raw) => game.parseAction(raw),
      createPosition: (playerId) => createAiTestPosition(game, initial, playerId),
    }
  }, [])

  return (
    <MultiSeatMatchConfigView<UnoSeat>
      header={header}
      seats={SEATS}
      minSeats={UNO_MIN_PLAYERS}
      maxSeats={UNO_MAX_PLAYERS}
      defaultSeatCount={UNO_MIN_PLAYERS}
      rulesSummary={UNO_RULES_SUMMARY}
      countHint="UNO 支持 2–6 人；每位玩家仍然摸 7 张，人数越多牌堆越短。"
      testContext={testContext}
      onStart={(config) => {
        const game = new UnoGame(config.seats.map((seat) => seat.id))
        onStart({ config, save: game.serialize(game.createInitialState()) })
      }}
    />
  )
}