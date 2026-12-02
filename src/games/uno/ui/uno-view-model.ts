import type { GameResult } from '@/core/contracts/result'
import type { UnoCardColor } from '@/components/game/PlayingCard'
import { isCardPlayable, isUnoSeat } from '../domain/rules'
import { selectResult } from '../domain/selectors'
import type {
  UnoCard,
  UnoColor,
  UnoDirection,
  UnoLastPlay,
  UnoSeat,
  UnoState,
  UnoStatus,
} from '../domain/types'
import { defaultUnoSeatName } from '../seat-meta'

export const UNO_COLOR_LABEL: Record<UnoColor, string> = {
  red: '红色',
  yellow: '黄色',
  green: '绿色',
  blue: '蓝色',
}

export function unoColorLabel(color: UnoColor): string {
  return UNO_COLOR_LABEL[color]
}

/** 牌面中央 / 角标使用的短字符。 */
export function unoCardGlyph(card: UnoCard): string {
  switch (card.type) {
    case 'number':
      return String(card.value ?? '?')
    case 'skip':
      return '⊘'
    case 'reverse':
      return '⇄'
    case 'drawTwo':
      return '+2'
    case 'wild':
      return 'W'
    case 'wildDrawFour':
      return '+4'
  }
}

/** 给卡牌组件用的五色键；万能牌使用 wild 底色。 */
export function unoCardColor(card: UnoCard): UnoCardColor {
  return card.color ?? 'wild'
}

export function unoCardLabel(card: UnoCard): string {
  if (card.color === null) {
    return card.type === 'wildDrawFour' ? '万能 +4' : '万能牌'
  }
  const color = unoColorLabel(card.color)
  switch (card.type) {
    case 'number':
      return `${color} ${card.value}`
    case 'skip':
      return `${color} 跳过`
    case 'reverse':
      return `${color} 反转`
    case 'drawTwo':
      return `${color} 罚抽两张`
    case 'wild':
    case 'wildDrawFour':
      return card.type === 'wildDrawFour' ? '万能 +4' : '万能牌'
  }
}

export function seatName(
  seat: UnoSeat,
  names: Readonly<Record<UnoSeat, string>>,
): string {
  return names[seat] ?? defaultUnoSeatName(seat)
}

export interface UnoHandCardView {
  readonly card: UnoCard
  readonly playable: boolean
  readonly drawn: boolean
}

export interface UnoOpponentView {
  readonly seat: UnoSeat
  readonly name: string
  readonly handCount: number
  readonly isCurrent: boolean
  readonly unoPending: boolean
}

export interface UnoLastPlayView {
  readonly seatName: string
  readonly cardLabel: string
  readonly declaredColor: UnoColor | null
  readonly skippedName: string | null
  readonly drawnName: string | null
  readonly drawnCount: number
}

export interface UnoResultView {
  readonly title: string
  readonly detail: string
  readonly winnerName: string
}

export interface UnoViewModelOptions {
  /** 本机房主席位，用于在 AI 回合展示自己的手牌。 */
  readonly viewer: UnoSeat | null
  /** 当前轮到、且由本机人类操作的席位；没有人类可操作时为 null。 */
  readonly interactiveSeat: UnoSeat | null
  readonly names: Readonly<Record<UnoSeat, string>>
}

export interface UnoViewModel {
  readonly seats: readonly UnoSeat[]
  readonly seatNames: Readonly<Record<UnoSeat, string>>
  /** 底部手牌所属席位：优先当前人类操作者，其次房主，最后第一位玩家。 */
  readonly handSeat: UnoSeat
  readonly handSeatName: string
  readonly hand: readonly UnoHandCardView[]
  readonly opponents: readonly UnoOpponentView[]
  readonly drawPileCount: number
  readonly discardTop: UnoCard | null
  readonly currentColor: UnoColor
  readonly currentSeat: UnoSeat | null
  readonly currentSeatName: string | null
  readonly direction: UnoDirection
  readonly status: UnoStatus
  readonly drawnCardId: string | null
  readonly unoDeclared: boolean
  readonly handSeatUnoPending: boolean
  readonly canDraw: boolean
  readonly canPass: boolean
  readonly canDeclareUno: boolean
  readonly canCatchUno: boolean
  readonly catchSeatName: string | null
  readonly lastPlay: UnoLastPlayView | null
  readonly result: UnoResultView | null
}

export function toUnoViewModel(
  state: Readonly<UnoState>,
  options: UnoViewModelOptions,
): UnoViewModel {
  const handSeat = options.interactiveSeat ?? options.viewer ?? state.seats[0]
  const viewerTurn =
    options.interactiveSeat !== null &&
    state.currentSeat === options.interactiveSeat &&
    state.status === 'playing'
  const hand = state.hands[handSeat]
  const names = options.names

  const handViews: UnoHandCardView[] = hand.map((card) => {
    const inDrawnScope =
      state.drawnCardId === null || state.drawnCardId === card.id
    return {
      card,
      playable: viewerTurn && inDrawnScope && isCardPlayable(state, hand, card),
      drawn: state.drawnCardId === card.id,
    }
  })
  const hasPlayable = handViews.some((item) => item.playable)

  return {
    seats: state.seats,
    seatNames: names,
    handSeat,
    handSeatName: seatName(handSeat, names),
    hand: handViews,
    opponents: state.seats
      .filter((seat) => seat !== handSeat)
      .map((seat) => ({
        seat,
        name: seatName(seat, names),
        handCount: state.hands[seat].length,
        isCurrent: state.currentSeat === seat,
        unoPending: state.unoPendingSeat === seat,
      })),
    drawPileCount: state.drawPile.length,
    discardTop:
      state.discardPile.length === 0
        ? null
        : state.discardPile[state.discardPile.length - 1],
    currentColor: state.currentColor,
    currentSeat: state.currentSeat,
    currentSeatName:
      state.currentSeat === null ? null : seatName(state.currentSeat, names),
    direction: state.direction,
    status: state.status,
    drawnCardId: state.drawnCardId,
    unoDeclared: state.unoDeclaredBy === handSeat,
    handSeatUnoPending: state.unoPendingSeat === handSeat,
    canDraw: viewerTurn && state.drawnCardId === null,
    canPass: viewerTurn && state.drawnCardId !== null,
    canDeclareUno:
      viewerTurn &&
      hasPlayable &&
      hand.length === 2 &&
      state.unoDeclaredBy !== handSeat,
    canCatchUno:
      viewerTurn &&
      state.unoPendingSeat !== null &&
      state.unoPendingSeat !== handSeat,
    catchSeatName:
      state.unoPendingSeat !== null && state.unoPendingSeat !== handSeat
        ? seatName(state.unoPendingSeat, names)
        : null,
    lastPlay: toLastPlayView(state.lastPlay, names),
    result: toResultView(selectResult(state), names),
  }
}

function toLastPlayView(
  lastPlay: UnoLastPlay | null,
  names: Readonly<Record<UnoSeat, string>>,
): UnoLastPlayView | null {
  if (lastPlay === null) {
    return null
  }
  return {
    seatName: seatName(lastPlay.seat, names),
    cardLabel: unoCardLabel(lastPlay.card),
    declaredColor: lastPlay.declaredColor,
    skippedName:
      lastPlay.skippedSeat === null ? null : seatName(lastPlay.skippedSeat, names),
    drawnName:
      lastPlay.drawnSeat === null ? null : seatName(lastPlay.drawnSeat, names),
    drawnCount: lastPlay.drawnCount,
  }
}

function toResultView(
  result: GameResult | null,
  names: Readonly<Record<UnoSeat, string>>,
): UnoResultView | null {
  if (result === null || result.outcome !== 'win') {
    return null
  }
  if (!isUnoSeat(result.winner)) {
    throw new Error(`对局结果里的获胜方不是合法席位：${result.winner}`)
  }
  const winnerName = seatName(result.winner, names)
  return {
    title: `${winnerName}获胜`,
    detail: `获胜方：${winnerName}`,
    winnerName,
  }
}