import { describe, expect, it } from 'vitest'
import { GameSession } from '@/core/session/GameSession'
import { UnoGame } from '../domain/UnoGame'
import { unoStateSchema } from '../domain/schema'
import { createInitialState } from '../domain/rules'
import { observeState, selectResult } from '../domain/selectors'
import { toUnoViewModel } from '../ui/uno-view-model'
import { toUnoCardFace } from '../ui/uno-card-face'
import { UNO_SEATS, type UnoSeat, type UnoState } from '../domain/types'

const TWO_SEATS: readonly UnoSeat[] = ['p1', 'p2']

const NAMES: Record<UnoSeat, string> = {
  p1: '小林',
  p2: '阿岚',
  p3: '玩家 3',
  p4: '玩家 4',
  p5: '玩家 5',
  p6: '玩家 6',
}

function allCards(state: UnoState) {
  return state.seats.flatMap((seat) => state.hands[seat]).concat(state.drawPile, state.discardPile)
}

describe('UNO 契约', () => {
  const game = new UnoGame(TWO_SEATS, 42)

  it('createInitialState 符合 stateSchema，108 张牌各就各位', () => {
    const state = game.createInitialState()
    expect(() => unoStateSchema.parse(state)).not.toThrow()

    expect(state.seats).toEqual(TWO_SEATS)
    expect(state.hands.p1).toHaveLength(7)
    expect(state.hands.p2).toHaveLength(7)
    expect(state.discardPile).toHaveLength(1)
    expect(state.discardPile[0].type).toBe('number')
    expect(state.currentSeat).toBe('p1')
    expect(state.direction).toBe('forward')
    expect(state.status).toBe('playing')

    const cards = allCards(state)
    expect(cards).toHaveLength(108)
    expect(new Set(cards.map((item) => item.id)).size).toBe(108)
  })

  it('六人局仍然一发满 7 张，未参与席位为空', () => {
    const six = new UnoGame(UNO_SEATS, 7)
    const state = six.createInitialState()
    expect(state.seats).toEqual(UNO_SEATS)
    for (const seat of UNO_SEATS) {
      expect(state.hands[seat]).toHaveLength(7)
    }
    expect(allCards(state)).toHaveLength(108)
    expect(state.drawPile).toHaveLength(108 - 6 * 7 - 1)
  })

  it('同一 seed 的发牌与初始颜色可复现', () => {
    expect(new UnoGame(TWO_SEATS, 42).createInitialState()).toEqual(game.createInitialState())
    const other = new UnoGame(TWO_SEATS, 43).createInitialState()
    expect(other).not.toEqual(game.createInitialState())
  })

  it('serialize → restore 深度一致', () => {
    const state = game.createInitialState()
    expect(game.restore(game.serialize(state))).toEqual(state)
  })

  it('observe 只暴露自己的手牌与其他人数量', () => {
    const state = new UnoGame(['p1', 'p2', 'p3'], 42).createInitialState()
    const observation = game.observe(state, 'p1')
    expect(observation.hand).toEqual(state.hands.p1)
    expect(observation.opponents).toEqual([
      { seat: 'p2', handCount: 7 },
      { seat: 'p3', handCount: 7 },
    ])
    expect(observation.drawPileCount).toBeGreaterThan(0)
    expect(observation.discardTop?.id).toBe(state.discardPile.at(-1)?.id)

    const serialized = JSON.stringify(observation)
    for (const other of ['p2', 'p3'] as const) {
      for (const item of state.hands[other]) {
        expect(serialized).not.toContain(item.id)
      }
    }
  })

  it('观察视图按手牌席位与姓名展示，不再出现方位称呼', () => {
    const state = game.createInitialState()
    const vm = toUnoViewModel(state, {
      viewer: 'p1',
      interactiveSeat: 'p1',
      names: NAMES,
    })
    expect(vm.handSeat).toBe('p1')
    expect(vm.handSeatName).toBe('小林')
    expect(vm.hand).toHaveLength(7)
    expect(vm.opponents).toEqual([
      { seat: 'p2', name: '阿岚', handCount: 7, isCurrent: false, unoPending: false },
    ])
    expect(vm.canDraw).toBe(true)
    expect(vm.canPass).toBe(false)
    expect(vm.discardTop).not.toBeNull()
    expect(vm.currentSeatName).toBe('小林')
  })

  it('牌面映射保留颜色、短字符与可读标签', () => {
    const face = toUnoCardFace({ id: 'red-7', color: 'red', type: 'number', value: 7 })
    expect(face.layout).toBe('uno')
    if (face.layout === 'uno') {
      expect(face.color).toBe('red')
      expect(face.value).toBe('7')
    }

    const wild = toUnoCardFace({ id: 'wild', color: null, type: 'wild', value: null })
    if (wild.layout === 'uno') {
      expect(wild.color).toBe('wild')
      expect(wild.value).toBe('W')
    }
  })

  it('初始局面没有结果，出完手牌后 selectResult 返回胜者', () => {
    const initial = game.createInitialState()
    expect(selectResult(initial)).toBeNull()

    const finished: UnoState = {
      ...initial,
      status: 'completed',
      winner: 'p1',
      currentSeat: null,
    }
    expect(selectResult(finished)).toEqual({ outcome: 'win', winner: 'p1' })
  })

  it('Session 拒绝非当前玩家与结构非法的动作', () => {
    const state = createInitialState(TWO_SEATS, 42)
    const session = new GameSession(game, { initialState: state })

    expect(() => session.dispatch('p2', { type: 'draw' })).toThrow()
    expect(() =>
      session.dispatch('p1', { type: 'playCard', cardId: 'not-in-hand' }),
    ).toThrow()
    expect(session.getSnapshot().version).toBe(0)
  })

  it('observe 对未知玩家显式报错', () => {
    const state = game.createInitialState()
    expect(() => observeState(state, 'p1')).not.toThrow()
    expect(() => game.observe(state, 'p3')).toThrow()
  })
})