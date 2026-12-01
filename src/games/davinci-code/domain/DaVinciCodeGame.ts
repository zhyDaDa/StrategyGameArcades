import { BaseGame } from '@/core/game/BaseGame'
import type { Transition } from '@/core/contracts/game'
import type { PlayerId } from '@/core/contracts/player'
import type { GameResult } from '@/core/contracts/result'
import { davinciActionSchema, davinciStateSchema } from './schema'
import {
  applyAction,
  createInitialState as buildInitialState,
  isDaVinciSeat,
  isLegalAction,
  listLegalActions,
} from './rules'
import { observeState, selectResult } from './selectors'
import type {
  DaVinciAction,
  DaVinciEvent,
  DaVinciObservation,
  DaVinciState,
} from './types'

export class DaVinciCodeGame extends BaseGame<
  DaVinciState,
  DaVinciAction,
  DaVinciObservation,
  DaVinciEvent
> {
  /** 传入固定 seed 时发牌可复现（测试 / 重放）；正常对局留空即每次随机。 */
  private readonly seed: number | undefined

  constructor(seed?: number) {
    super({
      id: 'davinci-code',
      rulesVersion: 1,
      stateSchema: davinciStateSchema,
      actionSchema: davinciActionSchema,
    })
    this.seed = seed
  }

  createInitialState(): DaVinciState {
    return buildInitialState(this.seed)
  }

  getCurrentPlayer(state: Readonly<DaVinciState>): PlayerId | null {
    return state.currentSeat
  }

  getLegalActions(state: Readonly<DaVinciState>, playerId: PlayerId): readonly DaVinciAction[] {
    if (!isDaVinciSeat(playerId)) {
      return []
    }
    return listLegalActions(state, playerId)
  }

  observe(state: Readonly<DaVinciState>, playerId: PlayerId): DaVinciObservation {
    if (!isDaVinciSeat(playerId)) {
      throw new Error(`未知玩家：${playerId}`)
    }
    return observeState(state, playerId)
  }

  reduce(
    state: Readonly<DaVinciState>,
    playerId: PlayerId,
    action: DaVinciAction,
  ): Transition<DaVinciState, DaVinciEvent> {
    if (!isDaVinciSeat(playerId)) {
      throw new Error(`未知玩家：${playerId}`)
    }
    return applyAction(state, playerId, action)
  }

  getResult(state: Readonly<DaVinciState>): GameResult | null {
    return selectResult(state)
  }

  override isActionLegal(
    state: Readonly<DaVinciState>,
    playerId: PlayerId,
    action: DaVinciAction,
  ): boolean {
    if (!isDaVinciSeat(playerId)) {
      return false
    }
    return isLegalAction(state, playerId, action)
  }
}