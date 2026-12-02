import { describe, expect, it } from 'vitest'
import { GameSession } from '@/core/session/GameSession'
import { runControllerTurn } from '@/core/session/turn-loop'
import { UnoHeuristicController } from '../ai/UnoHeuristicController'
import { UnoGame } from '../domain/UnoGame'
import {
  applyAction,
  buildUnoDeck,
  isCardPlayable,
  isLegalAction,
  listLegalActions,
  nextSeat,
} from '../domain/rules'
import type { UnoCard, UnoCardType, UnoColor, UnoSeat, UnoState } from '../domain/types'

function card(
  id: string,
  color: UnoColor | null,
  type: UnoCardType,
  value: number | null = null,
): UnoCard {
  return { id, color, type, value }
}

function hands(
  p1: readonly UnoCard[] = [],
  p2: readonly UnoCard[] = [],
  extra: Partial<Record<UnoSeat, readonly UnoCard[]>> = {},
): Record<UnoSeat, readonly UnoCard[]> {
  return { p1, p2, p3: [], p4: [], p5: [], p6: [], ...extra }
}

function makeState(overrides: Partial<UnoState> = {}): UnoState {
  const base: UnoState = {
    seed: 1,
    rngState: 1,
    seats: ['p1', 'p2'],
    direction: 'forward',
    hands: hands(
      [card('p1-red-1', 'red', 'number', 1), card('p1-blue-2', 'blue', 'number', 2)],
      [card('p2-green-3', 'green', 'number', 3), card('p2-yellow-4', 'yellow', 'number', 4)],
    ),
    drawPile: [card('d-red-5', 'red', 'number', 5), card('d-blue-6', 'blue', 'number', 6)],
    discardPile: [card('top-red-9', 'red', 'number', 9)],
    currentColor: 'red',
    currentSeat: 'p1',
    status: 'playing',
    drawnCardId: null,
    unoDeclaredBy: null,
    unoPendingSeat: null,
    lastPlay: null,
    winner: null,
  }
  return { ...base, ...overrides }
}

describe('UNO 规则', () => {
  it('牌堆是经典 108 张且 id 唯一', () => {
    const deck = buildUnoDeck()
    expect(deck).toHaveLength(108)
    expect(new Set(deck.map((item) => item.id)).size).toBe(108)
    expect(deck.filter((item) => item.type === 'wild')).toHaveLength(4)
    expect(deck.filter((item) => item.type === 'wildDrawFour')).toHaveLength(4)

    for (const color of ['red', 'yellow', 'green', 'blue'] as const) {
      const cards = deck.filter((item) => item.color === color)
      expect(cards).toHaveLength(25)
      expect(cards.filter((item) => item.type === 'number' && item.value === 0)).toHaveLength(1)
      expect(cards.filter((item) => item.type === 'number' && item.value === 7)).toHaveLength(2)
      expect(cards.filter((item) => item.type === 'skip')).toHaveLength(2)
      expect(cards.filter((item) => item.type === 'reverse')).toHaveLength(2)
      expect(cards.filter((item) => item.type === 'drawTwo')).toHaveLength(2)
    }
  })

  it('同色、同数字、同功能牌都能跟，万能牌随时可出', () => {
    const state = makeState()
    const hand = [
      card('red-any', 'red', 'skip'),
      card('blue-9', 'blue', 'number', 9),
      card('green-1', 'green', 'number', 1),
      card('wild', null, 'wild'),
    ]
    expect(isCardPlayable(state, hand, hand[0])).toBe(true)
    expect(isCardPlayable(state, hand, hand[1])).toBe(true)
    expect(isCardPlayable(state, hand, hand[2])).toBe(false)
    expect(isCardPlayable(state, hand, hand[3])).toBe(true)
  })

  it('万能 +4 只有在没有当前颜色牌时才可出', () => {
    const withRed = makeState({
      hands: hands([card('wild4', null, 'wildDrawFour'), card('red-1', 'red', 'number', 1)]),
    })
    expect(isCardPlayable(withRed, withRed.hands.p1, withRed.hands.p1[0])).toBe(false)

    const withoutRed = makeState({
      hands: hands([card('wild4', null, 'wildDrawFour'), card('blue-1', 'blue', 'number', 1)]),
    })
    expect(isCardPlayable(withoutRed, withoutRed.hands.p1, withoutRed.hands.p1[0])).toBe(true)
  })

  it('普通数字牌打出后轮到下一位玩家，并记录 UNO 待抓状态', () => {
    const result = applyAction(makeState(), 'p1', {
      type: 'playCard',
      cardId: 'p1-red-1',
    })
    expect(result.state.currentSeat).toBe('p2')
    expect(result.state.hands.p1).toHaveLength(1)
    expect(result.state.unoPendingSeat).toBe('p1')
    expect(result.state.discardPile.at(-1)?.id).toBe('p1-red-1')
    expect(result.events.some((event) => event.type === 'card.played')).toBe(true)
  })

  it('四人局：跳过让下一位失去回合，由再下一位行动', () => {
    const state = makeState({
      seats: ['p1', 'p2', 'p3', 'p4'],
      hands: hands(
        [card('p1-skip', 'red', 'skip'), card('p1-blue', 'blue', 'number', 2)],
        [card('p2-green', 'green', 'number', 3)],
        { p3: [card('p3-green', 'green', 'number', 3)], p4: [card('p4-yellow', 'yellow', 'number', 4)] },
      ),
    })
    const result = applyAction(state, 'p1', {
      type: 'playCard',
      cardId: 'p1-skip',
    })
    expect(result.state.currentSeat).toBe('p3')
    expect(result.state.lastPlay?.skippedSeat).toBe('p2')
    expect(
      result.events.some((event) => event.type === 'turn.skipped' && event.seat === 'p2'),
    ).toBe(true)
  })

  it('四人局：反转改变方向，轮到反方向的玩家', () => {
    const state = makeState({
      seats: ['p1', 'p2', 'p3', 'p4'],
      hands: hands(
        [card('p1-reverse', 'red', 'reverse'), card('p1-blue', 'blue', 'number', 2)],
        [card('p2-green', 'green', 'number', 3)],
        { p3: [card('p3-green', 'green', 'number', 3)], p4: [card('p4-yellow', 'yellow', 'number', 4)] },
      ),
    })
    const result = applyAction(state, 'p1', {
      type: 'playCard',
      cardId: 'p1-reverse',
    })
    expect(result.state.direction).toBe('backward')
    expect(result.state.currentSeat).toBe('p4')
    expect(
      result.events.some(
        (event) => event.type === 'direction.changed' && event.direction === 'backward',
      ),
    ).toBe(true)
  })

  it('双人局：反转与跳过都让对手失去回合，自己继续行动', () => {
    for (const type of ['skip', 'reverse'] as const) {
      const state = makeState({
        hands: hands([
          card(`p1-${type}`, 'red', type),
          card('p1-blue', 'blue', 'number', 2),
        ]),
      })
      const result = applyAction(state, 'p1', {
        type: 'playCard',
        cardId: `p1-${type}`,
      })
      expect(result.state.currentSeat).toBe('p1')
      expect(result.state.unoPendingSeat).toBeNull()
      expect(
        result.events.some(
          (event) => event.type === 'turn.skipped' && event.seat === 'p2',
        ),
      ).toBe(true)
    }
  })

  it('罚抽两张让下一位摸两张并失去回合', () => {
    const state = makeState({
      seats: ['p1', 'p2', 'p3'],
      hands: hands(
        [card('p1-draw2', 'red', 'drawTwo'), card('p1-blue', 'blue', 'number', 2)],
        [card('p2-green', 'green', 'number', 3)],
        { p3: [card('p3-green', 'green', 'number', 3)] },
      ),
      drawPile: [
        card('d-1', 'red', 'number', 5),
        card('d-2', 'blue', 'number', 6),
        card('d-3', 'green', 'number', 7),
      ],
    })
    const result = applyAction(state, 'p1', {
      type: 'playCard',
      cardId: 'p1-draw2',
    })
    expect(result.state.currentSeat).toBe('p3')
    expect(result.state.hands.p2).toHaveLength(3)
    expect(result.state.lastPlay?.drawnSeat).toBe('p2')
    expect(result.state.lastPlay?.drawnCount).toBe(2)
    expect(
      result.events.some(
        (event) => event.type === 'cards.drawn' && event.targetSeat === 'p2',
      ),
    ).toBe(true)
  })

  it('万能牌必须指定颜色，并改变当前颜色', () => {
    const state = makeState({
      hands: hands([card('wild', null, 'wild'), card('p1-blue', 'blue', 'number', 2)]),
    })
    expect(isLegalAction(state, 'p1', { type: 'playCard', cardId: 'wild' })).toBe(false)

    const result = applyAction(state, 'p1', {
      type: 'playCard',
      cardId: 'wild',
      color: 'green',
    })
    expect(result.state.currentColor).toBe('green')
    expect(result.state.currentSeat).toBe('p2')
    expect(result.events.some((event) => event.type === 'color.changed')).toBe(true)
  })

  it('抽到能出的牌会留在本回合，打出或停牌后结束', () => {
    const playableDraw = makeState({
      drawPile: [card('d-red-3', 'red', 'number', 3)],
    })
    const drawn = applyAction(playableDraw, 'p1', { type: 'draw' })
    expect(drawn.state.drawnCardId).toBe('d-red-3')
    expect(drawn.state.currentSeat).toBe('p1')

    const played = applyAction(drawn.state, 'p1', {
      type: 'playCard',
      cardId: 'd-red-3',
    })
    expect(played.state.currentSeat).toBe('p2')

    const passed = applyAction(drawn.state, 'p1', { type: 'pass' })
    expect(passed.state.currentSeat).toBe('p2')
    expect(passed.state.hands.p1.map((item) => item.id)).toContain('d-red-3')
  })

  it('抽到不能出的牌自动停牌', () => {
    const state = makeState({
      drawPile: [card('d-blue-8', 'blue', 'number', 8)],
    })
    const drawn = applyAction(state, 'p1', { type: 'draw' })
    expect(drawn.state.currentSeat).toBe('p2')
    expect(drawn.state.drawnCardId).toBeNull()
    expect(drawn.state.hands.p1.map((item) => item.id)).toContain('d-blue-8')
  })

  it('先喊 UNO 再出第二张牌不会留下破绽', () => {
    const state = makeState({
      hands: hands([
        card('p1-red-1', 'red', 'number', 1),
        card('p1-blue-2', 'blue', 'number', 2),
      ]),
    })
    const declared = applyAction(state, 'p1', { type: 'declareUno' })
    expect(declared.state.unoDeclaredBy).toBe('p1')

    const played = applyAction(declared.state, 'p1', {
      type: 'playCard',
      cardId: 'p1-red-1',
    })
    expect(played.state.hands.p1).toHaveLength(1)
    expect(played.state.unoPendingSeat).toBeNull()
  })

  it('忘记喊 UNO 会被下一位玩家抓住罚抽两张', () => {
    const state = makeState({
      hands: hands(
        [card('p1-red-1', 'red', 'number', 1), card('p1-blue-2', 'blue', 'number', 2)],
        [card('p2-green-3', 'green', 'number', 3), card('p2-yellow-4', 'yellow', 'number', 4)],
      ),
      drawPile: [card('d-1', 'red', 'number', 5), card('d-2', 'blue', 'number', 6)],
    })
    const played = applyAction(state, 'p1', {
      type: 'playCard',
      cardId: 'p1-red-1',
    })
    expect(played.state.unoPendingSeat).toBe('p1')
    expect(played.state.currentSeat).toBe('p2')

    const caught = applyAction(played.state, 'p2', { type: 'catchUno' })
    expect(caught.state.unoPendingSeat).toBeNull()
    expect(caught.state.hands.p1).toHaveLength(3)
    expect(caught.state.currentSeat).toBe('p2')
    expect(
      caught.events.some(
        (event) => event.type === 'uno.caught' && event.offender === 'p1',
      ),
    ).toBe(true)
  })

  it('出完最后一张牌立即获胜，功能牌不再结算', () => {
    const state = makeState({
      hands: hands([card('p1-draw2', 'red', 'drawTwo')]),
      drawPile: [card('d-1', 'red', 'number', 5), card('d-2', 'blue', 'number', 6)],
    })
    const result = applyAction(state, 'p1', {
      type: 'playCard',
      cardId: 'p1-draw2',
    })
    expect(result.state.status).toBe('completed')
    expect(result.state.winner).toBe('p1')
    expect(result.state.currentSeat).toBeNull()
    expect(result.state.hands.p2).toHaveLength(0)
    expect(result.state.drawPile).toHaveLength(2)
    expect(result.events.some((event) => event.type === 'game.finished')).toBe(true)
  })

  it('非法动作不改变 Session 状态', () => {
    const session = new GameSession(new UnoGame(['p1', 'p2'], 3), {
      initialState: makeState(),
    })
    const before = session.getState()
    expect(() =>
      session.dispatch('p1', { type: 'playCard', cardId: 'p2-green-3' }),
    ).toThrow()
    expect(session.getState()).toBe(before)
  })

  it('合法动作列表包含抽牌与可出的牌；座位顺序可循环计算', () => {
    const actions = listLegalActions(makeState(), 'p1')
    expect(actions.some((action) => action.type === 'draw')).toBe(true)
    expect(
      actions.some(
        (action) => action.type === 'playCard' && action.cardId === 'p1-red-1',
      ),
    ).toBe(true)

    const four = makeState({ seats: ['p1', 'p2', 'p3', 'p4'] })
    expect(nextSeat(four, 'p1', 1)).toBe('p2')
    expect(nextSeat(four, 'p1', 2)).toBe('p3')
    expect(nextSeat(four, 'p1', 1, 'backward')).toBe('p4')
  })

  it('四个算法席位能自动完成一整局', async () => {
    const game = new UnoGame(['p1', 'p2', 'p3', 'p4'], 11)
    const session = new GameSession(game)
    const controllers = {
      p1: new UnoHeuristicController('p1'),
      p2: new UnoHeuristicController('p2'),
      p3: new UnoHeuristicController('p3'),
      p4: new UnoHeuristicController('p4'),
    }

    for (let guard = 0; guard < 800 && session.getSnapshot().result === null; guard += 1) {
      const current = session.getSnapshot().currentPlayer
      if (current === null) {
        throw new Error('对局未结束时没有当前玩家。')
      }
      const controller =
        current === 'p1'
          ? controllers.p1
          : current === 'p2'
            ? controllers.p2
            : current === 'p3'
              ? controllers.p3
              : controllers.p4
      await runControllerTurn(session, controller, new AbortController().signal)
    }

    expect(session.getSnapshot().result).not.toBeNull()
  })
})