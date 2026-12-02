import type { GameResult } from '@/core/contracts/result'
import { isUnoSeat, selectTopCard } from './rules'
import type {
  UnoObservation,
  UnoSeat,
  UnoState,
} from './types'

export function selectResult(state: Readonly<UnoState>): GameResult | null {
  if (state.status !== 'completed' || state.winner === null) {
    return null
  }
  return { outcome: 'win', winner: state.winner }
}

/**
 * 只暴露观察者可见的信息：自己的手牌、其他玩家的手牌数量、牌堆深度与桌面公开牌。
 * `unoPendingSeat` 是桌面上的公开事实（忘记喊 UNO），所有玩家都能看到。
 */
export function observeState(
  state: Readonly<UnoState>,
  viewer: UnoSeat,
): UnoObservation {
  if (!state.seats.includes(viewer)) {
    throw new Error(`观察者不在本局席位中：${viewer}`)
  }
  const drawnCard =
    state.drawnCardId === null || state.currentSeat !== viewer
      ? null
      : (state.hands[viewer].find((card) => card.id === state.drawnCardId) ?? null)
  if (
    state.drawnCardId !== null &&
    state.currentSeat === viewer &&
    drawnCard === null
  ) {
    throw new Error(`抽到的牌不在观察者手牌里：${state.drawnCardId}`)
  }

  return {
    viewer,
    seats: state.seats,
    direction: state.direction,
    hand: state.hands[viewer],
    opponents: state.seats
      .filter((seat) => seat !== viewer)
      .map((seat) => ({ seat, handCount: state.hands[seat].length })),
    drawPileCount: state.drawPile.length,
    discardTop: selectTopCard(state),
    currentColor: state.currentColor,
    currentSeat: state.currentSeat,
    status: state.status,
    drawnCard,
    unoDeclared: state.unoDeclaredBy === viewer,
    viewerUnoPending: state.unoPendingSeat === viewer,
    pendingSeat: state.unoPendingSeat,
    lastPlay: state.lastPlay,
    winner: state.winner,
  }
}

export function isActiveSeat(state: Readonly<UnoState>, seat: string): seat is UnoSeat {
  return isUnoSeat(seat) && state.seats.includes(seat)
}