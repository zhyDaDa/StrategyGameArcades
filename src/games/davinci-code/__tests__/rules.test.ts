import { describe, expect, it } from 'vitest'
import {
  applyAction,
  isGuessCorrect,
  isLegalAction,
  legalInsertIndices,
  moveJokerWithinRow,
  rankKey,
} from '../domain/rules'
import type { DaVinciColor, DaVinciState, DaVinciTile } from '../domain/types'

function tile(
  id: string,
  color: DaVinciColor,
  rank: number | null,
  revealed = false,
): DaVinciTile {
  return { id, color, rank, revealed }
}

function makeState(overrides: Partial<DaVinciState> = {}): DaVinciState {
  const base: DaVinciState = {
    seed: 1,
    rows: {
      south: [tile('black-0', 'black', 0), tile('black-1', 'black', 1)],
      north: [tile('white-0', 'white', 0), tile('white-1', 'white', 1)],
    },
    piles: {
      black: [tile('black-2', 'black', 2)],
      white: [tile('white-2', 'white', 2)],
    },
    status: 'playing',
    stage: 'guess',
    currentSeat: 'south',
    setupQueue: [],
    pending: null,
    drawnThisTurn: null,
    correctGuessesThisTurn: 0,
    lastGuess: null,
    winner: null,
  }
  return { ...base, ...overrides }
}

describe('达芬奇密码规则', () => {
  it('数值顺序：白牌大于同数值黑牌', () => {
    expect(rankKey('black', 0)).toBeLessThan(rankKey('white', 0))
    expect(rankKey('white', 0)).toBeLessThan(rankKey('black', 1))
    expect(rankKey('black', 11)).toBeLessThan(rankKey('white', 11))
  })

  it('数字牌只能放进保持数值升序的缝隙', () => {
    const row = [tile('black-0', 'black', 0), tile('black-2', 'black', 2)]
    expect(legalInsertIndices(row, tile('white-1', 'white', 1))).toEqual([1])
    expect(legalInsertIndices(row, tile('black-1', 'black', 1))).toEqual([1])
    expect(legalInsertIndices(row, tile('white-9', 'white', 9))).toEqual([2])
  })

  it('鬼牌夹在数字之间时，两侧都是数字牌的合法落点', () => {
    const row = [
      tile('black-4', 'black', 4),
      tile('black-joker', 'black', null),
      tile('white-6', 'white', 6),
    ]
    expect(legalInsertIndices(row, tile('white-4', 'white', 4))).toEqual([1, 2])
  })

  it('鬼牌可以在行内任意位置移动', () => {
    const row = [
      tile('black-0', 'black', 0),
      tile('black-1', 'black', 1),
      tile('black-joker', 'black', null),
    ]
    expect(moveJokerWithinRow(row, 'black-joker', 0).map((t) => t.id)).toEqual([
      'black-joker',
      'black-0',
      'black-1',
    ])
    expect(moveJokerWithinRow(row, 'black-joker', 1).map((t) => t.id)).toEqual([
      'black-0',
      'black-joker',
      'black-1',
    ])
  })

  it('数字牌只能落到合法缝隙；鬼牌两侧都能放牌', () => {
    const base = makeState({
      stage: 'place',
      rows: {
        south: [
          tile('black-4', 'black', 4),
          tile('black-joker', 'black', null),
          tile('white-6', 'white', 6),
        ],
        north: [],
      },
      pending: { seat: 'south', tile: tile('white-4', 'white', 4) },
    })

    // 鬼牌左边
    const left = applyAction(base, 'south', { type: 'placePending', index: 1 })
    expect(left.state.rows.south.map((t) => t.id)).toEqual([
      'black-4',
      'white-4',
      'black-joker',
      'white-6',
    ])
    expect(left.state.stage).toBe('guess')
    expect(left.state.pending).toBeNull()

    // 鬼牌右边
    const right = applyAction(base, 'south', { type: 'placePending', index: 2 })
    expect(right.state.rows.south.map((t) => t.id)).toEqual([
      'black-4',
      'black-joker',
      'white-4',
      'white-6',
    ])

    // 会打乱升序的缝隙不合法
    expect(isLegalAction(base, 'south', { type: 'placePending', index: 0 })).toBe(false)
    expect(() =>
      applyAction(base, 'south', { type: 'placePending', index: 0 }),
    ).toThrow()
  })

  it('猜对公开目标并可以继续猜', () => {
    const result = applyAction(makeState(), 'south', {
      type: 'guess',
      targetTileId: 'white-1',
      guess: { kind: 'number', color: 'white', rank: 1 },
    })
    expect(result.state.rows.north.find((t) => t.id === 'white-1')?.revealed).toBe(true)
    expect(result.state.currentSeat).toBe('south')
    expect(result.state.correctGuessesThisTurn).toBe(1)
    expect(result.state.status).toBe('playing')
  })

  it('猜错立即结束回合', () => {
    const result = applyAction(makeState(), 'south', {
      type: 'guess',
      targetTileId: 'white-1',
      guess: { kind: 'number', color: 'black', rank: 1 },
    })
    expect(result.state.currentSeat).toBe('north')
    expect(result.state.stage).toBe('draw')
    expect(result.state.correctGuessesThisTurn).toBe(0)
    expect(result.state.lastGuess?.penaltyTileId).toBeNull()
  })

  it('猜错时公开自己本回合刚抽到的牌作为惩罚', () => {
    const state = makeState({
      rows: {
        south: [tile('black-0', 'black', 0), tile('white-2', 'white', 2)],
        north: [tile('white-0', 'white', 0), tile('white-1', 'white', 1)],
      },
      drawnThisTurn: { seat: 'south', tileId: 'white-2' },
    })
    const result = applyAction(state, 'south', {
      type: 'guess',
      targetTileId: 'white-1',
      guess: { kind: 'number', color: 'black', rank: 1 },
    })
    expect(result.state.rows.south.find((t) => t.id === 'white-2')?.revealed).toBe(true)
    expect(result.state.lastGuess?.penaltyTileId).toBe('white-2')
    expect(
      result.events.some(
        (event) => event.type === 'tile.revealed' && event.seat === 'south' && event.tileId === 'white-2',
      ),
    ).toBe(true)
    expect(result.state.drawnThisTurn).toBeNull()
    expect(result.state.currentSeat).toBe('north')
  })

  it('猜错惩罚公开最后一张暗牌即判负', () => {
    const state = makeState({
      rows: {
        south: [tile('black-0', 'black', 0, true), tile('white-2', 'white', 2)],
        north: [tile('white-0', 'white', 0)],
      },
      drawnThisTurn: { seat: 'south', tileId: 'white-2' },
    })
    const result = applyAction(state, 'south', {
      type: 'guess',
      targetTileId: 'white-0',
      guess: { kind: 'number', color: 'black', rank: 0 },
    })
    expect(result.state.status).toBe('completed')
    expect(result.state.winner).toBe('north')
    expect(result.state.currentSeat).toBeNull()
  })

  it('猜穿对方最后一张暗牌即获胜', () => {
    const state = makeState({
      rows: {
        south: [tile('black-0', 'black', 0)],
        north: [tile('white-0', 'white', 0)],
      },
    })
    const result = applyAction(state, 'south', {
      type: 'guess',
      targetTileId: 'white-0',
      guess: { kind: 'number', color: 'white', rank: 0 },
    })
    expect(result.state.status).toBe('completed')
    expect(result.state.winner).toBe('south')
    expect(result.state.currentSeat).toBeNull()
  })

  it('鬼牌猜对只认鬼牌', () => {
    const joker = tile('black-joker', 'black', null)
    const number = tile('black-3', 'black', 3)
    expect(isGuessCorrect(joker, { kind: 'joker' })).toBe(true)
    expect(isGuessCorrect(number, { kind: 'joker' })).toBe(false)
    expect(isGuessCorrect(joker, { kind: 'number', color: 'black', rank: 3 })).toBe(false)
  })

  it('已公开的牌不能再猜；未猜对前不能结束回合', () => {
    const revealed = makeState({
      rows: {
        south: [tile('black-0', 'black', 0)],
        north: [tile('white-0', 'white', 0, true)],
      },
    })
    expect(
      isLegalAction(revealed, 'south', {
        type: 'guess',
        targetTileId: 'white-0',
        guess: { kind: 'joker' },
      }),
    ).toBe(false)
    expect(isLegalAction(makeState(), 'south', { type: 'stopGuessing' })).toBe(false)
  })

  it('摆牌阶段移动鬼牌，双方完成后进入对局', () => {
    const setup = makeState({
      status: 'setup',
      stage: 'setup',
      currentSeat: 'south',
      setupQueue: ['south', 'north'],
      rows: {
        south: [tile('black-0', 'black', 0), tile('black-joker', 'black', null)],
        north: [tile('white-0', 'white', 0), tile('white-joker', 'white', null)],
      },
      piles: { black: [], white: [] },
    })

    const moved = applyAction(setup, 'south', {
      type: 'positionJoker',
      tileId: 'black-joker',
      index: 0,
    })
    expect(moved.state.rows.south.map((t) => t.id)).toEqual(['black-joker', 'black-0'])

    const southReady = applyAction(moved.state, 'south', { type: 'setupReady' })
    expect(southReady.state.status).toBe('setup')
    expect(southReady.state.currentSeat).toBe('north')

    const northReady = applyAction(southReady.state, 'north', { type: 'setupReady' })
    expect(northReady.state.status).toBe('playing')
    expect(northReady.state.currentSeat).toBe('south')
  })
})