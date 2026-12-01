import type { GameResult } from '@/core/contracts/result'
import type {
  DaVinciObservation,
  DaVinciObservedTile,
  DaVinciSeat,
  DaVinciState,
  DaVinciTile,
} from './types'

/**
 * 牌的可见性：数字 / 鬼牌身份只有拥有者与已公开时才可见；
 * 但「黑牌还是白牌」是桌上的公开信息（实体牌的背面就是该颜色），
 * 因此隐藏牌也保留 color，只隐藏 rank / isJoker。
 * `viewer === null` 表示观战视角，同样只看得到公开颜色与已公开的牌。
 */
export function observedTile(
  tile: DaVinciTile,
  ownerSeat: DaVinciSeat,
  viewer: DaVinciSeat | null,
): DaVinciObservedTile {
  const visible = tile.revealed || (viewer !== null && ownerSeat === viewer)
  if (!visible) {
    return {
      id: tile.id,
      revealed: false,
      hidden: true,
      color: tile.color,
      rank: null,
      isJoker: null,
    }
  }
  return {
    id: tile.id,
    revealed: tile.revealed,
    hidden: false,
    color: tile.color,
    rank: tile.rank,
    isJoker: tile.rank === null,
  }
}

export function observeState(state: Readonly<DaVinciState>, viewer: DaVinciSeat): DaVinciObservation {
  return {
    viewer,
    rows: {
      south: state.rows.south.map((tile) => observedTile(tile, 'south', viewer)),
      north: state.rows.north.map((tile) => observedTile(tile, 'north', viewer)),
    },
    pileCounts: {
      black: state.piles.black.length,
      white: state.piles.white.length,
    },
    status: state.status,
    stage: state.stage,
    currentSeat: state.currentSeat,
    pending:
      state.pending === null
        ? null
        : observedTile(state.pending.tile, state.pending.seat, viewer),
    correctGuessesThisTurn: state.correctGuessesThisTurn,
    winner: state.winner,
    lastGuess: state.lastGuess,
  }
}

export function selectResult(state: Readonly<DaVinciState>): GameResult | null {
  if (state.status !== 'completed' || state.winner === null) {
    return null
  }
  return { outcome: 'win', winner: state.winner }
}

/** 对方尚未公开的牌；用于生成可猜测的目标列表。 */
export function selectHiddenTiles(
  state: Readonly<DaVinciState>,
  owner: DaVinciSeat,
): readonly DaVinciTile[] {
  return state.rows[owner].filter((tile) => !tile.revealed)
}