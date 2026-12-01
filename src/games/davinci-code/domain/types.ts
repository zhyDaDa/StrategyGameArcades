import type { GameResult } from '@/core/contracts/result'

/** 桌面上固定的两个席位；渲染时把「本机玩家」放在下方。 */
export const DAVINCI_SEATS = ['south', 'north'] as const
export type DaVinciSeat = (typeof DAVINCI_SEATS)[number]

/** 牌的颜色：白牌在数值顺序中大于同数值的黑牌。 */
export const DAVINCI_COLORS = ['black', 'white'] as const
export type DaVinciColor = (typeof DAVINCI_COLORS)[number]

export const DAVINCI_MAX_RANK = 11

/**
 * 一张牌。`rank === null` 表示鬼牌（横线），它可以摆在行内任意位置，
 * 也不参与「非鬼牌按数值升序」的排序约束。
 */
export interface DaVinciTile {
  readonly id: string
  readonly color: DaVinciColor
  readonly rank: number | null
  /** 是否已被对手猜中并公开。自己的牌始终对自己可见，但仍记录公开状态。 */
  readonly revealed: boolean
}

/** 只保留排序需要的颜色与数值；规则落点计算可同时用于完整牌与观察牌。 */
export interface DaVinciRankedTile {
  readonly color: DaVinciColor | null
  readonly rank: number | null
}

/** 首阶段摆鬼牌、之后依次抽牌 / 放牌 / 猜牌。 */
export type DaVinciStage = 'setup' | 'draw' | 'place' | 'guess'

export type DaVinciStatus = 'setup' | 'playing' | 'completed'

/** 猜牌结果：具体到颜色与数值，或直接猜鬼牌。 */
export type DaVinciGuess =
  | { readonly kind: 'number'; readonly color: DaVinciColor; readonly rank: number }
  | { readonly kind: 'joker' }

/** 抽到手、尚未摆进牌行的牌；只有鬼牌允许选择落点，数字牌由规则吸附。 */
export interface DaVinciPending {
  readonly seat: DaVinciSeat
  readonly tile: DaVinciTile
}

export interface DaVinciLastGuess {
  readonly seat: DaVinciSeat
  readonly targetTileId: string
  readonly guess: DaVinciGuess
  readonly correct: boolean
  /** 猜错时，猜牌者本回合刚抽到的牌被公开；没有可公开的牌时为 null。 */
  readonly penaltyTileId: string | null
}

/** 本回合抽到、已经放进牌行的牌；猜错时公开它作为惩罚。 */
export interface DaVinciDrawnThisTurn {
  readonly seat: DaVinciSeat
  readonly tileId: string
}

export interface DaVinciState {
  readonly seed: number
  readonly rows: Record<DaVinciSeat, readonly DaVinciTile[]>
  readonly piles: Record<DaVinciColor, readonly DaVinciTile[]>
  readonly status: DaVinciStatus
  readonly stage: DaVinciStage
  readonly currentSeat: DaVinciSeat | null
  /** 仍需摆鬼牌的席位；为空后进入正常对局。 */
  readonly setupQueue: readonly DaVinciSeat[]
  readonly pending: DaVinciPending | null
  /** 本回合抽到的牌；猜错时会被公开。 */
  readonly drawnThisTurn: DaVinciDrawnThisTurn | null
  /** 本回合已连续猜对的次数；大于 0 时玩家可以主动结束回合。 */
  readonly correctGuessesThisTurn: number
  readonly lastGuess: DaVinciLastGuess | null
  readonly winner: DaVinciSeat | null
}

export type DaVinciAction =
  | { readonly type: 'positionJoker'; readonly tileId: string; readonly index: number }
  | { readonly type: 'setupReady' }
  | { readonly type: 'draw'; readonly color: DaVinciColor }
  | { readonly type: 'placePending'; readonly index: number }
  | { readonly type: 'guess'; readonly targetTileId: string; readonly guess: DaVinciGuess }
  | { readonly type: 'stopGuessing' }

export type DaVinciEvent =
  | { readonly type: 'setup.ready'; readonly seat: DaVinciSeat }
  | { readonly type: 'tile.drawn'; readonly seat: DaVinciSeat; readonly color: DaVinciColor; readonly tileId: string }
  | { readonly type: 'tile.placed'; readonly seat: DaVinciSeat; readonly tileId: string }
  | { readonly type: 'guess.made'; readonly seat: DaVinciSeat; readonly targetTileId: string; readonly guess: DaVinciGuess; readonly correct: boolean }
  | { readonly type: 'tile.revealed'; readonly seat: DaVinciSeat; readonly tileId: string }
  | { readonly type: 'turn.changed'; readonly seat: DaVinciSeat }
  | { readonly type: 'game.finished'; readonly winner: DaVinciSeat }

/** 对某个观察者可见的牌：隐藏牌只暴露 id 与「已公开」状态，不泄漏颜色与数值。 */
export interface DaVinciObservedTile {
  readonly id: string
  readonly revealed: boolean
  readonly hidden: boolean
  readonly color: DaVinciColor | null
  readonly rank: number | null
  readonly isJoker: boolean | null
}

export interface DaVinciObservation {
  readonly viewer: DaVinciSeat
  readonly rows: Record<DaVinciSeat, readonly DaVinciObservedTile[]>
  readonly pileCounts: Record<DaVinciColor, number>
  readonly status: DaVinciStatus
  readonly stage: DaVinciStage
  readonly currentSeat: DaVinciSeat | null
  readonly pending: DaVinciObservedTile | null
  readonly correctGuessesThisTurn: number
  readonly winner: DaVinciSeat | null
  readonly lastGuess: DaVinciLastGuess | null
}

export type DaVinciResult = GameResult