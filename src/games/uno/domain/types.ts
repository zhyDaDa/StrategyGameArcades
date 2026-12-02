import type { GameResult } from '@/core/contracts/result'

/** 最多支持六个席位；每局实际参与的顺序由 State 里的 `seats` 决定。 */
export const UNO_SEATS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'] as const
export type UnoSeat = (typeof UNO_SEATS)[number]

export const UNO_MIN_PLAYERS = 2
export const UNO_MAX_PLAYERS = 6

/** 出牌方向；反转牌会切换方向。 */
export const UNO_DIRECTIONS = ['forward', 'backward'] as const
export type UnoDirection = (typeof UNO_DIRECTIONS)[number]

/** 牌面的四种颜色；万能牌没有牌面颜色，单独用 `UnoCardColor` 的 wild 表示。 */
export const UNO_COLORS = ['red', 'yellow', 'green', 'blue'] as const
export type UnoColor = (typeof UNO_COLORS)[number]

export const UNO_CARD_TYPES = [
  'number',
  'skip',
  'reverse',
  'drawTwo',
  'wild',
  'wildDrawFour',
] as const
export type UnoCardType = (typeof UNO_CARD_TYPES)[number]

export interface UnoCard {
  readonly id: string
  /** 万能牌为 null；其余牌必为四色之一。 */
  readonly color: UnoColor | null
  readonly type: UnoCardType
  /** 仅数字牌有 0–9。 */
  readonly value: number | null
}

export type UnoStatus = 'playing' | 'completed'

/** 最近一次出牌的可公开事实；用于提示条与动画。 */
export interface UnoLastPlay {
  readonly seat: UnoSeat
  readonly card: UnoCard
  /** 万能牌选定的颜色；普通牌为 null。 */
  readonly declaredColor: UnoColor | null
  /** 因跳过 / 罚抽而失去回合的席位。 */
  readonly skippedSeat: UnoSeat | null
  /** 被罚抽的席位；没有罚抽时为 null。 */
  readonly drawnSeat: UnoSeat | null
  /** 罚抽实际发生的张数。 */
  readonly drawnCount: number
}

export interface UnoState {
  readonly seed: number
  /** 重洗弃牌堆时推进的可序列化 PRNG 状态。 */
  readonly rngState: number
  /** 本局参与的席位，顺序即座位顺序。 */
  readonly seats: readonly UnoSeat[]
  readonly direction: UnoDirection
  /** 六个席位都保留键；未参与的席位为空数组。 */
  readonly hands: Record<UnoSeat, readonly UnoCard[]>
  readonly drawPile: readonly UnoCard[]
  /** 末尾即牌堆顶。 */
  readonly discardPile: readonly UnoCard[]
  /** 万能牌打出后选定的颜色；决定下一张牌能否跟。 */
  readonly currentColor: UnoColor
  readonly currentSeat: UnoSeat | null
  readonly status: UnoStatus
  /** 本回合抽到、尚未决定打或不打的牌。 */
  readonly drawnCardId: string | null
  /** 本回合已经喊过 UNO 的席位。 */
  readonly unoDeclaredBy: UnoSeat | null
  /** 只剩一张牌却未喊 UNO 的席位；其他玩家可以抓它罚抽。 */
  readonly unoPendingSeat: UnoSeat | null
  readonly lastPlay: UnoLastPlay | null
  readonly winner: UnoSeat | null
}

export type UnoAction =
  | { readonly type: 'playCard'; readonly cardId: string; readonly color?: UnoColor }
  | { readonly type: 'draw' }
  | { readonly type: 'pass' }
  | { readonly type: 'declareUno' }
  | { readonly type: 'catchUno' }

export type UnoEvent =
  | { readonly type: 'card.played'; readonly seat: UnoSeat; readonly cardId: string; readonly color: UnoColor }
  | { readonly type: 'card.drawn'; readonly seat: UnoSeat; readonly cardId: string; readonly playable: boolean }
  | { readonly type: 'cards.drawn'; readonly targetSeat: UnoSeat; readonly count: number; readonly reason: 'drawTwo' | 'wildDrawFour' | 'unoPenalty' }
  | { readonly type: 'turn.skipped'; readonly seat: UnoSeat }
  | { readonly type: 'direction.changed'; readonly direction: UnoDirection }
  | { readonly type: 'color.changed'; readonly color: UnoColor }
  | { readonly type: 'uno.called'; readonly seat: UnoSeat }
  | { readonly type: 'uno.caught'; readonly offender: UnoSeat; readonly by: UnoSeat }
  | { readonly type: 'turn.changed'; readonly seat: UnoSeat }
  | { readonly type: 'game.finished'; readonly winner: UnoSeat }

export interface UnoOpponentCount {
  readonly seat: UnoSeat
  readonly handCount: number
}

/** 观察者只看到自己的手牌与其他玩家的数量；牌堆深度与桌面公开信息可见。 */
export interface UnoObservation {
  readonly viewer: UnoSeat
  readonly seats: readonly UnoSeat[]
  readonly direction: UnoDirection
  readonly hand: readonly UnoCard[]
  readonly opponents: readonly UnoOpponentCount[]
  readonly drawPileCount: number
  readonly discardTop: UnoCard | null
  readonly currentColor: UnoColor
  readonly currentSeat: UnoSeat | null
  readonly status: UnoStatus
  readonly drawnCard: UnoCard | null
  readonly unoDeclared: boolean
  readonly viewerUnoPending: boolean
  /** 当前可以抓的未喊 UNO 席位（公开信息）；没有时为 null。 */
  readonly pendingSeat: UnoSeat | null
  readonly lastPlay: UnoLastPlay | null
  readonly winner: UnoSeat | null
}

export type UnoResult = GameResult