import type { Transition } from '@/core/contracts/game'
import {
  UNO_COLORS,
  UNO_MAX_PLAYERS,
  UNO_MIN_PLAYERS,
  UNO_SEATS,
  type UnoAction,
  type UnoCard,
  type UnoCardType,
  type UnoColor,
  type UnoDirection,
  type UnoEvent,
  type UnoSeat,
  type UnoState,
} from './types'

export const UNO_INITIAL_HAND = 7

/** 未指定席位时的默认双人局。 */
export const DEFAULT_UNO_SEATS: readonly UnoSeat[] = ['p1', 'p2']

const ACTION_CARD_TYPES = ['skip', 'reverse', 'drawTwo'] as const satisfies readonly UnoCardType[]

export function isUnoSeat(value: string): value is UnoSeat {
  return (UNO_SEATS as readonly string[]).includes(value)
}

export function normalizeSeats(seats: readonly UnoSeat[]): readonly UnoSeat[] {
  if (seats.length < UNO_MIN_PLAYERS || seats.length > UNO_MAX_PLAYERS) {
    throw new Error(`UNO 需要 ${UNO_MIN_PLAYERS}–${UNO_MAX_PLAYERS} 位玩家。`)
  }
  if (new Set(seats).size !== seats.length) {
    throw new Error('UNO 席位不能重复。')
  }
  return [...seats]
}

/**
 * 可序列化的单步 PRNG（mulberry32 的变体）。
 * 规则内不允许无种子随机源，洗牌只通过状态里的 `rngState` 推进。
 */
export interface UnoRandomStep {
  readonly value: number
  readonly state: number
}

export function stepUnoRandom(state: number): UnoRandomStep {
  const nextState = (state + 0x6d2b79f5) >>> 0
  let t = nextState
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return {
    value: ((t ^ (t >>> 14)) >>> 0) / 4294967296,
    state: nextState,
  }
}

function shuffle<T>(
  items: readonly T[],
  initialState: number,
): { readonly cards: T[]; readonly rngState: number } {
  const cards = [...items]
  let rngState = initialState
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const step = stepUnoRandom(rngState)
    rngState = step.state
    const swapIndex = Math.floor(step.value * (index + 1))
    const swap = cards[index]
    cards[index] = cards[swapIndex]
    cards[swapIndex] = swap
  }
  return { cards, rngState }
}

/** 经典 108 张：每色 0 一张、1–9 各两张、三种功能牌各两张，另有四张万能与四张万能 +4。 */
export function buildUnoDeck(): readonly UnoCard[] {
  const cards: UnoCard[] = []

  for (const color of UNO_COLORS) {
    cards.push({ id: `${color}-number-0`, color, type: 'number', value: 0 })
    for (let value = 1; value <= 9; value += 1) {
      for (let copy = 0; copy < 2; copy += 1) {
        cards.push({
          id: `${color}-number-${value}-${copy}`,
          color,
          type: 'number',
          value,
        })
      }
    }
    for (const type of ACTION_CARD_TYPES) {
      for (let copy = 0; copy < 2; copy += 1) {
        cards.push({ id: `${color}-${type}-${copy}`, color, type, value: null })
      }
    }
  }

  for (let copy = 0; copy < 4; copy += 1) {
    cards.push({ id: `wild-${copy}`, color: null, type: 'wild', value: null })
    cards.push({ id: `wildDrawFour-${copy}`, color: null, type: 'wildDrawFour', value: null })
  }

  return cards
}

export function selectTopCard(state: Readonly<UnoState>): UnoCard | null {
  return state.discardPile.length === 0
    ? null
    : state.discardPile[state.discardPile.length - 1]
}

function emptyHands(): Record<UnoSeat, UnoCard[]> {
  return { p1: [], p2: [], p3: [], p4: [], p5: [], p6: [] }
}

export function createInitialState(
  seats: readonly UnoSeat[] = DEFAULT_UNO_SEATS,
  seed?: number,
): UnoState {
  const roster = normalizeSeats(seats)
  const resolvedSeed = seed ?? Math.floor(Math.random() * 0x7fffffff)
  const shuffled = shuffle(buildUnoDeck(), resolvedSeed >>> 0)
  const deck = shuffled.cards

  const hands = emptyHands()
  for (const seat of roster) {
    hands[seat] = deck.splice(0, UNO_INITIAL_HAND)
  }

  // 起始弃牌固定为数字牌，避免开局就触发跳过 / 罚抽等效果。
  const firstNumberIndex = deck.findIndex((card) => card.type === 'number')
  if (firstNumberIndex < 0) {
    throw new Error('UNO 牌堆里没有数字牌，无法开始对局。')
  }
  const top = deck.splice(firstNumberIndex, 1)[0]
  if (top.color === null) {
    throw new Error('起始牌必须是彩色牌。')
  }

  return {
    seed: resolvedSeed,
    rngState: shuffled.rngState,
    seats: roster,
    direction: 'forward',
    hands,
    drawPile: deck,
    discardPile: [top],
    currentColor: top.color,
    currentSeat: roster[0],
    status: 'playing',
    drawnCardId: null,
    unoDeclaredBy: null,
    unoPendingSeat: null,
    lastPlay: null,
    winner: null,
  }
}

/** 从 `from` 出发沿当前（或指定）方向前进若干席位；座位顺序由 State 的 `seats` 决定。 */
export function nextSeat(
  state: Readonly<UnoState>,
  from: UnoSeat,
  steps = 1,
  direction: UnoDirection = state.direction,
): UnoSeat {
  const index = state.seats.indexOf(from)
  if (index < 0) {
    throw new Error(`席位不在本局中：${from}`)
  }
  const step = direction === 'forward' ? 1 : -1
  const length = state.seats.length
  const nextIndex = (((index + step * steps) % length) + length) % length
  return state.seats[nextIndex]
}

/**
 * 一张牌能否跟当前桌面。
 * 万能 +4 只在手里没有当前颜色的牌时才能打出（官方限制）；
 * 万能牌任意时刻可出。
 */
export function isCardPlayable(
  state: Readonly<UnoState>,
  hand: readonly UnoCard[],
  card: UnoCard,
): boolean {
  if (card.type === 'wildDrawFour') {
    return !hand.some(
      (other) => other.id !== card.id && other.color === state.currentColor,
    )
  }
  if (card.type === 'wild') {
    return true
  }
  if (card.color === state.currentColor) {
    return true
  }

  const top = selectTopCard(state)
  if (top === null) {
    return true
  }
  if (card.type === 'number' && top.type === 'number') {
    return card.value === top.value
  }
  return card.type === top.type
}

function assertPlaying(state: Readonly<UnoState>, seat: UnoSeat): void {
  if (!state.seats.includes(seat)) {
    throw new Error(`${seat} 不在本局席位中。`)
  }
  if (state.status === 'completed') {
    throw new Error('对局已结束。')
  }
  if (state.currentSeat !== seat) {
    throw new Error(`当前轮到 ${state.currentSeat ?? '无'}，不是 ${seat}。`)
  }
}

function handCard(state: Readonly<UnoState>, seat: UnoSeat, cardId: string): UnoCard {
  const card = state.hands[seat].find((item) => item.id === cardId)
  if (card === undefined) {
    throw new Error(`手牌里没有这张牌：${cardId}`)
  }
  return card
}

function assertPlayableCard(
  state: Readonly<UnoState>,
  seat: UnoSeat,
  action: Extract<UnoAction, { type: 'playCard' }>,
): void {
  const card = handCard(state, seat, action.cardId)

  if (state.drawnCardId !== null && state.drawnCardId !== card.id) {
    throw new Error('本回合只能打出刚抽到的那张牌，或选择停牌。')
  }
  if (card.color === null) {
    if (action.color === undefined) {
      throw new Error('打出万能牌时必须指定一种颜色。')
    }
  } else if (action.color !== undefined) {
    throw new Error('普通牌不能指定颜色。')
  }
  if (!isCardPlayable(state, state.hands[seat], card)) {
    throw new Error('这张牌不能跟当前颜色或牌面。')
  }
}

function assertPlayCardColor(
  state: Readonly<UnoState>,
  seat: UnoSeat,
  action: Extract<UnoAction, { type: 'playCard' }>,
): UnoColor {
  const card = handCard(state, seat, action.cardId)
  const color = card.color ?? action.color
  if (color === undefined) {
    throw new Error('打出万能牌时必须指定一种颜色。')
  }
  return color
}

/** 唯一的合法性判定入口：Session 与 `applyAction` 共用。 */
export function assertLegalAction(
  state: Readonly<UnoState>,
  seat: UnoSeat,
  action: UnoAction,
): void {
  assertPlaying(state, seat)

  switch (action.type) {
    case 'playCard': {
      assertPlayableCard(state, seat, action)
      return
    }
    case 'draw': {
      if (state.drawnCardId !== null) {
        throw new Error('本回合已经抽过牌，请打出抽到的牌或停牌。')
      }
      return
    }
    case 'pass': {
      if (state.drawnCardId === null) {
        throw new Error('没有抽到的牌可以留下。')
      }
      return
    }
    case 'declareUno': {
      const hand = state.hands[seat]
      const canPlay =
        state.drawnCardId === null
          ? hand.some((card) => isCardPlayable(state, hand, card))
          : hand.some(
              (card) => card.id === state.drawnCardId && isCardPlayable(state, hand, card),
            )
      if (!canPlay) {
        throw new Error('当前没有可打出的牌，不需要喊 UNO。')
      }
      if (hand.length !== 2) {
        throw new Error('只能在手里还剩两张牌时喊 UNO。')
      }
      if (state.unoDeclaredBy === seat) {
        throw new Error('本回合已经喊过 UNO。')
      }
      return
    }
    case 'catchUno': {
      if (state.unoPendingSeat === null || state.unoPendingSeat === seat) {
        throw new Error('当前没有可以抓的 UNO。')
      }
      return
    }
  }
}

export function isLegalAction(
  state: Readonly<UnoState>,
  seat: UnoSeat,
  action: UnoAction,
): boolean {
  try {
    assertLegalAction(state, seat, action)
    return true
  } catch {
    return false
  }
}

function playActionsFor(card: UnoCard): readonly UnoAction[] {
  if (card.color === null) {
    return UNO_COLORS.map((color) => ({ type: 'playCard', cardId: card.id, color }))
  }
  return [{ type: 'playCard', cardId: card.id }]
}

export function listLegalActions(
  state: Readonly<UnoState>,
  seat: UnoSeat,
): readonly UnoAction[] {
  if (
    state.status !== 'playing' ||
    state.currentSeat !== seat ||
    !state.seats.includes(seat)
  ) {
    return []
  }

  const actions: UnoAction[] = []

  if (state.unoPendingSeat !== null && state.unoPendingSeat !== seat) {
    actions.push({ type: 'catchUno' })
  }

  const hand = state.hands[seat]

  if (state.drawnCardId !== null) {
    const card = hand.find((item) => item.id === state.drawnCardId)
    if (card === undefined) {
      throw new Error(`抽到的牌不在手牌里：${state.drawnCardId}`)
    }
    if (isCardPlayable(state, hand, card)) {
      actions.push(...playActionsFor(card))
      if (hand.length === 2 && state.unoDeclaredBy !== seat) {
        actions.push({ type: 'declareUno' })
      }
    }
    actions.push({ type: 'pass' })
    return actions
  }

  for (const card of hand) {
    if (isCardPlayable(state, hand, card)) {
      actions.push(...playActionsFor(card))
    }
  }

  actions.push({ type: 'draw' })

  if (
    hand.length === 2 &&
    state.unoDeclaredBy !== seat &&
    hand.some((card) => isCardPlayable(state, hand, card))
  ) {
    actions.push({ type: 'declareUno' })
  }

  return actions
}

interface DrawResult {
  readonly drawn: readonly UnoCard[]
  readonly drawPile: readonly UnoCard[]
  readonly discardPile: readonly UnoCard[]
  readonly rngState: number
}

/** 抽牌；牌堆抽空时把弃牌堆除顶牌外重洗回去。 */
function drawCards(state: Readonly<UnoState>, count: number): DrawResult {
  let drawPile = [...state.drawPile]
  let discardPile = [...state.discardPile]
  let rngState = state.rngState
  const drawn: UnoCard[] = []

  while (drawn.length < count) {
    if (drawPile.length === 0) {
      if (discardPile.length <= 1) {
        break
      }
      const top = discardPile[discardPile.length - 1]
      const shuffled = shuffle(discardPile.slice(0, -1), rngState)
      drawPile = shuffled.cards
      rngState = shuffled.rngState
      discardPile = [top]
    }
    const next = drawPile.pop()
    if (next === undefined) {
      break
    }
    drawn.push(next)
  }

  return { drawn, drawPile, discardPile, rngState }
}

function setHand(
  hands: Readonly<Record<UnoSeat, readonly UnoCard[]>>,
  seat: UnoSeat,
  hand: readonly UnoCard[],
): Record<UnoSeat, readonly UnoCard[]> {
  return { ...hands, [seat]: hand }
}

interface EffectOutcome {
  readonly direction: UnoDirection
  readonly nextSeat: UnoSeat
  readonly skippedSeat: UnoSeat | null
  readonly drawnSeat: UnoSeat | null
  readonly drawCount: number
  readonly directionChanged: boolean
}

function resolveCardEffect(
  state: Readonly<UnoState>,
  seat: UnoSeat,
  type: UnoCardType,
): EffectOutcome {
  switch (type) {
    case 'skip':
      return {
        direction: state.direction,
        nextSeat: nextSeat(state, seat, 2),
        skippedSeat: nextSeat(state, seat, 1),
        drawnSeat: null,
        drawCount: 0,
        directionChanged: false,
      }
    case 'reverse': {
      const direction: UnoDirection =
        state.direction === 'forward' ? 'backward' : 'forward'
      if (state.seats.length === 2) {
        return {
          direction,
          nextSeat: seat,
          skippedSeat: nextSeat(state, seat, 1, direction),
          drawnSeat: null,
          drawCount: 0,
          directionChanged: true,
        }
      }
      return {
        direction,
        nextSeat: nextSeat(state, seat, 1, direction),
        skippedSeat: null,
        drawnSeat: null,
        drawCount: 0,
        directionChanged: true,
      }
    }
    case 'drawTwo':
    case 'wildDrawFour': {
      const drawnSeat = nextSeat(state, seat, 1)
      return {
        direction: state.direction,
        nextSeat: nextSeat(state, seat, 2),
        skippedSeat: drawnSeat,
        drawnSeat,
        drawCount: type === 'drawTwo' ? 2 : 4,
        directionChanged: false,
      }
    }
    case 'number':
    case 'wild':
      return {
        direction: state.direction,
        nextSeat: nextSeat(state, seat, 1),
        skippedSeat: null,
        drawnSeat: null,
        drawCount: 0,
        directionChanged: false,
      }
  }
}

function applyPlay(
  state: Readonly<UnoState>,
  seat: UnoSeat,
  action: Extract<UnoAction, { type: 'playCard' }>,
): Transition<UnoState, UnoEvent> {
  const card = handCard(state, seat, action.cardId)
  const color = assertPlayCardColor(state, seat, action)
  const handAfter = state.hands[seat].filter((item) => item.id !== card.id)
  const discardPile = [...state.discardPile, card]
  const events: UnoEvent[] = [
    { type: 'card.played', seat, cardId: card.id, color },
  ]
  if (card.color === null) {
    events.push({ type: 'color.changed', color })
  }

  if (handAfter.length === 0) {
    events.push({ type: 'game.finished', winner: seat })
    return {
      state: {
        ...state,
        hands: setHand(state.hands, seat, handAfter),
        discardPile,
        currentColor: color,
        currentSeat: null,
        status: 'completed',
        drawnCardId: null,
        unoDeclaredBy: null,
        unoPendingSeat: null,
        lastPlay: {
          seat,
          card,
          declaredColor: card.color === null ? color : null,
          skippedSeat: null,
          drawnSeat: null,
          drawnCount: 0,
        },
        winner: seat,
      },
      events,
    }
  }

  const effect = resolveCardEffect(state, seat, card.type)
  if (effect.directionChanged) {
    events.push({ type: 'direction.changed', direction: effect.direction })
  }
  if (effect.skippedSeat !== null) {
    events.push({ type: 'turn.skipped', seat: effect.skippedSeat })
  }

  let hands = setHand(state.hands, seat, handAfter)
  let drawPile = state.drawPile
  let nextDiscardPile: readonly UnoCard[] = discardPile
  let rngState = state.rngState
  let drawnCount = 0

  if (effect.drawCount > 0 && effect.drawnSeat !== null) {
    const draw = drawCards({ ...state, discardPile }, effect.drawCount)
    hands = setHand(hands, effect.drawnSeat, [
      ...hands[effect.drawnSeat],
      ...draw.drawn,
    ])
    drawPile = draw.drawPile
    nextDiscardPile = draw.discardPile
    rngState = draw.rngState
    drawnCount = draw.drawn.length
    if (drawnCount > 0) {
      events.push({
        type: 'cards.drawn',
        targetSeat: effect.drawnSeat,
        count: drawnCount,
        reason: card.type === 'drawTwo' ? 'drawTwo' : 'wildDrawFour',
      })
    }
  }

  // 只剩一张牌：喊过 UNO 就安全，否则其他玩家可以抓。
  const unoDeclaredBy = state.unoDeclaredBy === seat ? null : state.unoDeclaredBy
  const droppedToOneCard = handAfter.length === 1

  events.push({ type: 'turn.changed', seat: effect.nextSeat })

  return {
    state: {
      ...state,
      hands,
      drawPile,
      discardPile: nextDiscardPile,
      rngState,
      direction: effect.direction,
      currentColor: color,
      currentSeat: effect.nextSeat,
      drawnCardId: null,
      unoDeclaredBy,
      // 自己立刻继续行动时没有抓 UNO 的窗口，直接关闭。
      unoPendingSeat:
        droppedToOneCard && effect.nextSeat !== seat && state.unoDeclaredBy !== seat
          ? seat
          : null,
      lastPlay: {
        seat,
        card,
        declaredColor: card.color === null ? color : null,
        skippedSeat: effect.skippedSeat,
        drawnSeat: effect.drawnSeat,
        drawnCount,
      },
    },
    events,
  }
}

function applyDraw(
  state: Readonly<UnoState>,
  seat: UnoSeat,
): Transition<UnoState, UnoEvent> {
  const draw = drawCards(state, 1)

  if (draw.drawn.length === 0) {
    const next = nextSeat(state, seat, 1)
    return {
      state: {
        ...state,
        drawPile: draw.drawPile,
        discardPile: draw.discardPile,
        rngState: draw.rngState,
        currentSeat: next,
        drawnCardId: null,
        unoDeclaredBy: null,
        unoPendingSeat: null,
      },
      events: [{ type: 'turn.changed', seat: next }],
    }
  }

  const card = draw.drawn[0]
  const hand = [...state.hands[seat], card]
  const baseState: UnoState = {
    ...state,
    hands: setHand(state.hands, seat, hand),
    drawPile: draw.drawPile,
    discardPile: draw.discardPile,
    rngState: draw.rngState,
    drawnCardId: null,
    unoPendingSeat: null,
  }
  const playable = isCardPlayable(baseState, hand, card)
  const events: UnoEvent[] = [
    { type: 'card.drawn', seat, cardId: card.id, playable },
  ]

  if (playable) {
    return { state: { ...baseState, drawnCardId: card.id }, events }
  }

  const next = nextSeat(state, seat, 1)
  events.push({ type: 'turn.changed', seat: next })
  return {
    state: { ...baseState, currentSeat: next, unoDeclaredBy: null },
    events,
  }
}

function applyPass(
  state: Readonly<UnoState>,
  seat: UnoSeat,
): Transition<UnoState, UnoEvent> {
  const next = nextSeat(state, seat, 1)
  return {
    state: {
      ...state,
      currentSeat: next,
      drawnCardId: null,
      unoDeclaredBy: null,
      unoPendingSeat: null,
    },
    events: [{ type: 'turn.changed', seat: next }],
  }
}

function applyDeclareUno(
  state: Readonly<UnoState>,
  seat: UnoSeat,
): Transition<UnoState, UnoEvent> {
  return {
    state: { ...state, unoDeclaredBy: seat },
    events: [{ type: 'uno.called', seat }],
  }
}

function applyCatchUno(
  state: Readonly<UnoState>,
  seat: UnoSeat,
): Transition<UnoState, UnoEvent> {
  const offender = state.unoPendingSeat
  if (offender === null) {
    throw new Error('当前没有可以抓的 UNO。')
  }
  const draw = drawCards(state, 2)
  const events: UnoEvent[] = [
    { type: 'uno.caught', offender, by: seat },
  ]
  if (draw.drawn.length > 0) {
    events.push({
      type: 'cards.drawn',
      targetSeat: offender,
      count: draw.drawn.length,
      reason: 'unoPenalty',
    })
  }

  return {
    state: {
      ...state,
      hands: setHand(state.hands, offender, [...state.hands[offender], ...draw.drawn]),
      drawPile: draw.drawPile,
      discardPile: draw.discardPile,
      rngState: draw.rngState,
      unoPendingSeat: null,
    },
    events,
  }
}

export function applyAction(
  state: Readonly<UnoState>,
  seat: UnoSeat,
  action: UnoAction,
): Transition<UnoState, UnoEvent> {
  assertLegalAction(state, seat, action)

  switch (action.type) {
    case 'playCard':
      return applyPlay(state, seat, action)
    case 'draw':
      return applyDraw(state, seat)
    case 'pass':
      return applyPass(state, seat)
    case 'declareUno':
      return applyDeclareUno(state, seat)
    case 'catchUno':
      return applyCatchUno(state, seat)
  }
}