import type { GameResult } from '@/core/contracts/result'
import { observedTile, selectResult } from '../domain/selectors'
import { isDaVinciSeat, otherSeat } from '../domain/rules'
import type {
  DaVinciColor,
  DaVinciGuess,
  DaVinciLastGuess,
  DaVinciObservedTile,
  DaVinciStatus,
  DaVinciSeat,
  DaVinciStage,
  DaVinciState,
} from '../domain/types'

export const DAVINCI_SEAT_LABEL: Record<DaVinciSeat, string> = {
  south: '下方',
  north: '上方',
}

export const DAVINCI_COLOR_LABEL: Record<DaVinciColor, string> = {
  black: '黑',
  white: '白',
}

export function seatLabel(seat: DaVinciSeat): string {
  return DAVINCI_SEAT_LABEL[seat]
}

export function colorLabel(color: DaVinciColor): string {
  return DAVINCI_COLOR_LABEL[color]
}

export function guessLabel(guess: DaVinciGuess): string {
  if (guess.kind === 'joker') {
    return '鬼牌'
  }
  return `${colorLabel(guess.color)}${guess.rank}`
}

/** 从本机视角称呼席位：自己是「你」，另一方是「对手」；观战时用固定方位。 */
export function relativeLabel(seat: DaVinciSeat, viewer: DaVinciSeat | null): string {
  if (viewer === null) {
    return seatLabel(seat)
  }
  return seat === viewer ? '你' : '对手'
}

export function tileLabel(tile: DaVinciObservedTile): string {
  if (tile.hidden) {
    return tile.color === null ? '暗牌' : `${colorLabel(tile.color)}暗牌`
  }
  if (tile.color === null) {
    return '暗牌'
  }
  if (tile.isJoker === true) {
    return `${colorLabel(tile.color)}鬼牌`
  }
  return `${colorLabel(tile.color)}${tile.rank}`
}

export interface DaVinciViewRow {
  readonly seat: DaVinciSeat
  readonly tiles: readonly DaVinciObservedTile[]
}

export interface DaVinciPendingView {
  readonly seat: DaVinciSeat
  readonly tile: DaVinciObservedTile
}

export interface DaVinciResultView {
  readonly title: string
  readonly detail: string
  readonly winner: DaVinciSeat
}

/** 上一次猜牌的可展示结果：谁猜、猜的哪张、猜了什么、对错与惩罚牌。 */
export interface DaVinciGuessResultView {
  readonly seat: DaVinciSeat
  /** 被猜的牌属于哪一方（= 猜牌者的对手）。 */
  readonly targetSeat: DaVinciSeat
  readonly targetTileId: string
  /** 从本机视角数，被猜的是该牌行第几张（1 起）。 */
  readonly targetNumber: number
  readonly guessLabel: string
  readonly correct: boolean
  readonly penaltyTileId: string | null
}

export interface DaVinciViewModel {
  /** 本机操作者席位；观战时为 null。 */
  readonly viewer: DaVinciSeat | null
  readonly bottom: DaVinciViewRow
  readonly top: DaVinciViewRow
  readonly pileCounts: Record<DaVinciColor, number>
  readonly status: DaVinciStatus
  readonly stage: DaVinciStage
  readonly currentSeat: DaVinciSeat | null
  readonly pending: DaVinciPendingView | null
  readonly correctGuessesThisTurn: number
  readonly winner: DaVinciSeat | null
  readonly guessResult: DaVinciGuessResultView | null
  readonly result: DaVinciResultView | null
}

export function toDaVinciViewModel(
  state: Readonly<DaVinciState>,
  viewer: DaVinciSeat | null,
): DaVinciViewModel {
  const bottomSeat = viewer ?? 'south'
  const topSeat = otherSeat(bottomSeat)

  const row = (seat: DaVinciSeat): DaVinciViewRow => ({
    seat,
    tiles: state.rows[seat].map((tile) => observedTile(tile, seat, viewer)),
  })

  const bottomRow = row(bottomSeat)
  // 对手坐在对面：从他视角是自己的升序，从我视角看过去就是镜像的降序。
  // 显示时反转，才能与实体桌面、以及牌背上的「>」提示保持一致。
  const topRowRaw = row(topSeat)
  const topRow: DaVinciViewRow = {
    ...topRowRaw,
    tiles: [...topRowRaw.tiles].reverse(),
  }

  const pendingVisible = state.pending !== null && viewer !== null && state.pending.seat === viewer
  const pendingView: DaVinciPendingView | null =
    pendingVisible && state.pending !== null
      ? {
          seat: state.pending.seat,
          tile: observedTile(state.pending.tile, state.pending.seat, viewer),
        }
      : null

  return {
    viewer,
    bottom: bottomRow,
    top: topRow,
    pileCounts: {
      black: state.piles.black.length,
      white: state.piles.white.length,
    },
    status: state.status,
    stage: state.stage,
    currentSeat: state.currentSeat,
    pending: pendingView,
    correctGuessesThisTurn: state.correctGuessesThisTurn,
    winner: state.winner,
    guessResult: toGuessResultView(state.lastGuess, state, bottomSeat),
    result: toResultView(selectResult(state), viewer),
  }
}

function toGuessResultView(
  lastGuess: DaVinciLastGuess | null,
  state: Readonly<DaVinciState>,
  bottomSeat: DaVinciSeat,
): DaVinciGuessResultView | null {
  if (lastGuess === null) {
    return null
  }
  const targetSeat = otherSeat(lastGuess.seat)
  const row = state.rows[targetSeat]
  const index = row.findIndex((tile) => tile.id === lastGuess.targetTileId)
  if (index < 0) {
    throw new Error(`上次猜牌的目标不在牌行中：${lastGuess.targetTileId}`)
  }
  // 对手牌行渲染时反转，按本机视角报「第几张」。
  const displayIndex = targetSeat === bottomSeat ? index : row.length - 1 - index
  return {
    seat: lastGuess.seat,
    targetSeat,
    targetTileId: lastGuess.targetTileId,
    targetNumber: displayIndex + 1,
    guessLabel: guessLabel(lastGuess.guess),
    correct: lastGuess.correct,
    penaltyTileId: lastGuess.penaltyTileId,
  }
}

function toResultView(
  result: GameResult | null,
  viewer: DaVinciSeat | null,
): DaVinciResultView | null {
  if (result === null || result.outcome !== 'win') {
    return null
  }
  if (!isDaVinciSeat(result.winner)) {
    throw new Error(`对局结果里的获胜方不是合法席位：${result.winner}`)
  }
  const winner = result.winner
  const title =
    viewer === null
      ? `${seatLabel(winner)}获胜`
      : winner === viewer
        ? '你猜穿了对手'
        : '你的暗牌被看穿'
  return {
    title,
    detail: `获胜方：${seatLabel(winner)}`,
    winner,
  }
}