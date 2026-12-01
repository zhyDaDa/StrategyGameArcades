import { useMemo, type ReactNode } from 'react'
import type { MatchSeatEntry } from '@/components/game/MatchSeatSetup/MatchSeatSetup'
import { PlayerBadge } from '@/components/game/PlayerBadge/PlayerBadge'
import { TwoSeatMatchConfigView } from '@/components/game/TwoSeatMatchConfig/TwoSeatMatchConfig'
import {
  createAiTestPosition,
  type AiGameTestContext,
} from '@/presentation/match-setup/ai-test-context'
import { PLAYER_SEAT_META } from '@/presentation/player-seats/player-seats'
import { DaVinciCodeGame } from '../domain/DaVinciCodeGame'
import type { DaVinciSeat } from '../domain/types'
import { DAVINCI_RULES_SUMMARY, type DaVinciMatchConfig } from './match-config'

export interface DaVinciConfigViewProps {
  readonly header: ReactNode
  readonly onStart: (payload: { readonly config: DaVinciMatchConfig; readonly save: string }) => void
}

const SEATS: readonly [MatchSeatEntry<DaVinciSeat>, MatchSeatEntry<DaVinciSeat>] = [
  {
    id: 'south',
    label: '下方',
    hint: '先手 · 你的视角',
    badge: (
      <PlayerBadge
        symbol={PLAYER_SEAT_META.red.symbol}
        color={PLAYER_SEAT_META.red.color}
      />
    ),
  },
  {
    id: 'north',
    label: '上方',
    hint: '后手 · 对手',
    badge: (
      <PlayerBadge
        symbol={PLAYER_SEAT_META.blue.symbol}
        color={PLAYER_SEAT_META.blue.color}
      />
    ),
  },
]

export function DaVinciConfigView({ header, onStart }: DaVinciConfigViewProps) {
  const testContext = useMemo<AiGameTestContext>(() => {
    const game = new DaVinciCodeGame()
    const initial = game.createInitialState()
    return {
      gameId: 'davinci-code',
      gameName: '达芬奇密码',
      rulesSummary: DAVINCI_RULES_SUMMARY,
      parseAction: (raw) => game.parseAction(raw),
      createPosition: (playerId) => createAiTestPosition(game, initial, playerId),
    }
  }, [])

  return (
    <TwoSeatMatchConfigView<DaVinciSeat>
      header={header}
      seats={SEATS}
      rulesSummary={DAVINCI_RULES_SUMMARY}
      testContext={testContext}
      onStart={(config) => {
        const game = new DaVinciCodeGame()
        onStart({ config, save: game.serialize(game.createInitialState()) })
      }}
    />
  )
}