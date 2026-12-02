import { BaseGame } from '@/core/game/BaseGame'
import type { Transition } from '@/core/contracts/game'
import type { PlayerId } from '@/core/contracts/player'
import type { GameResult } from '@/core/contracts/result'
import { unoActionSchema, unoStateSchema } from './schema'
import {
  DEFAULT_UNO_SEATS,
  applyAction,
  createInitialState as buildInitialState,
  isLegalAction,
  isUnoSeat,
  listLegalActions,
  normalizeSeats,
} from './rules'
import { observeState, selectResult } from './selectors'
import type {
  UnoAction,
  UnoEvent,
  UnoObservation,
  UnoSeat,
  UnoState,
} from './types'

export class UnoGame extends BaseGame<UnoState, UnoAction, UnoObservation, UnoEvent> {
  private readonly seats: readonly UnoSeat[]
  /** 传入固定 seed 时发牌与重洗可复现；正常对局留空即每次随机。 */
  private readonly seed: number | undefined

  constructor(seats: readonly UnoSeat[] = DEFAULT_UNO_SEATS, seed?: number) {
    super({
      id: 'uno',
      // 席位从固定两人改为可变 2–6 人，旧存档不再兼容。
      rulesVersion: 2,
      stateSchema: unoStateSchema,
      actionSchema: unoActionSchema,
    })
    this.seats = normalizeSeats(seats)
    this.seed = seed
  }

  createInitialState(): UnoState {
    return buildInitialState(this.seats, this.seed)
  }

  getCurrentPlayer(state: Readonly<UnoState>): PlayerId | null {
    return state.currentSeat
  }

  getLegalActions(state: Readonly<UnoState>, playerId: PlayerId): readonly UnoAction[] {
    if (!isUnoSeat(playerId) || !state.seats.includes(playerId)) {
      return []
    }
    return listLegalActions(state, playerId)
  }

  observe(state: Readonly<UnoState>, playerId: PlayerId): UnoObservation {
    if (!isUnoSeat(playerId) || !state.seats.includes(playerId)) {
      throw new Error(`未知玩家：${playerId}`)
    }
    return observeState(state, playerId)
  }

  reduce(
    state: Readonly<UnoState>,
    playerId: PlayerId,
    action: UnoAction,
  ): Transition<UnoState, UnoEvent> {
    if (!isUnoSeat(playerId) || !state.seats.includes(playerId)) {
      throw new Error(`未知玩家：${playerId}`)
    }
    return applyAction(state, playerId, action)
  }

  getResult(state: Readonly<UnoState>): GameResult | null {
    return selectResult(state)
  }

  override isActionLegal(
    state: Readonly<UnoState>,
    playerId: PlayerId,
    action: UnoAction,
  ): boolean {
    if (!isUnoSeat(playerId) || !state.seats.includes(playerId)) {
      return false
    }
    return isLegalAction(state, playerId, action)
  }
}