import { describe, expect, it } from 'vitest'
import { replayGame } from '@/core/history/replay'
import { GameSession } from '@/core/session/GameSession'
import { runControllerTurn } from '@/core/session/turn-loop'
import { DaVinciHeuristicController } from '../ai/DaVinciHeuristicController'
import { DaVinciCodeGame } from '../domain/DaVinciCodeGame'
import { davinciStateSchema } from '../domain/schema'
import { applyAction, isDaVinciSeat, rankKey } from '../domain/rules'
import { toDaVinciViewModel } from '../ui/davinci-view-model'
import type { DaVinciState, DaVinciTile } from '../domain/types'

function tile(id: string, color: 'black' | 'white', rank: number | null): DaVinciTile {
  return { id, color, rank, revealed: false }
}

function craftedPlayingState(): DaVinciState {
  return {
    seed: 7,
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
}

describe('达芬奇密码契约', () => {
  const game = new DaVinciCodeGame(42)

  it('createInitialState 符合 stateSchema，且牌集合完整', () => {
    const state = game.createInitialState()
    expect(() => davinciStateSchema.parse(state)).not.toThrow()

    expect(state.rows.south).toHaveLength(4)
    expect(state.rows.north).toHaveLength(4)
    // 双方都必须经过摆牌阶段，避免「有鬼牌才有摆牌」泄露信息。
    expect(state.status).toBe('setup')
    expect(state.setupQueue).toEqual(['south', 'north'])

    const all = [
      ...state.rows.south,
      ...state.rows.north,
      ...state.piles.black,
      ...state.piles.white,
    ]
    expect(all).toHaveLength(26)
    expect(new Set(all.map((item) => item.id)).size).toBe(26)
  })

  it('数字牌在各自牌行里保持数值升序', () => {
    const state = game.createInitialState()
    for (const seat of ['south', 'north'] as const) {
      const keys = state.rows[seat]
        .filter((item) => item.rank !== null && item.color !== null)
        .map((item) => rankKey(item.color, item.rank as number))
      expect(keys).toEqual([...keys].sort((a, b) => a - b))
    }
  })

  it('同一 seed 的发牌可复现', () => {
    expect(new DaVinciCodeGame(42).createInitialState()).toEqual(game.createInitialState())
  })

  it('serialize → restore 深度一致', () => {
    const state = game.createInitialState()
    expect(game.restore(game.serialize(state))).toEqual(state)
  })

  it('observe 隐藏对方数值，但公开牌的颜色', () => {
    const state = game.createInitialState()
    const observation = game.observe(state, 'south')
    state.rows.north.forEach((tile, index) => {
      if (tile.revealed) {
        return
      }
      const observed = observation.rows.north[index]
      expect(observed.hidden).toBe(true)
      expect(observed.color).toBe(tile.color)
      expect(observed.rank).toBeNull()
      expect(observed.isJoker).toBeNull()
    })
    for (const item of observation.rows.south) {
      expect(item.hidden).toBe(false)
    }
  })

  it('展示时对手牌行按对坐方向反转，暗牌保留公开颜色', () => {
    const state = game.createInitialState()
    const vm = toDaVinciViewModel(state, 'south')
    expect(vm.bottom.tiles.map((tile) => tile.id)).toEqual(
      state.rows.south.map((tile) => tile.id),
    )
    expect(vm.top.tiles.map((tile) => tile.id)).toEqual(
      [...state.rows.north].reverse().map((tile) => tile.id),
    )
    for (const tile of vm.top.tiles) {
      if (tile.hidden) {
        expect(tile.color).not.toBeNull()
        expect(tile.rank).toBeNull()
      }
    }
  })

  it('猜牌结果视图给出被猜第几张与猜错的代价牌', () => {
    const played = applyAction(
      { ...craftedPlayingState(), drawnThisTurn: { seat: 'south', tileId: 'black-1' } },
      'south',
      {
        type: 'guess',
        targetTileId: 'white-1',
        guess: { kind: 'number', color: 'black', rank: 1 },
      },
    )
    const vm = toDaVinciViewModel(played.state, 'south')
    expect(vm.guessResult).not.toBeNull()
    expect(vm.guessResult?.seat).toBe('south')
    expect(vm.guessResult?.targetSeat).toBe('north')
    // 对手牌行渲染时反转：white-1 从本机视角是第 1 张。
    expect(vm.guessResult?.targetNumber).toBe(1)
    expect(vm.guessResult?.correct).toBe(false)
    expect(vm.guessResult?.penaltyTileId).toBe('black-1')
    expect(vm.bottom.tiles.find((tile) => tile.id === 'black-1')?.revealed).toBe(true)
  })

  it('非法动作不改变状态', () => {
    const session = new GameSession(game, { initialState: craftedPlayingState() })
    const before = session.getState()
    expect(() => session.dispatch('south', { type: 'stopGuessing' })).toThrow()
    expect(session.getState()).toBe(before)
  })

  it('启发式对启发式可完局，且可从行为记录重放', async () => {
    const seeded = new DaVinciCodeGame(20261201)
    const session = new GameSession(seeded)
    const controllers = {
      south: new DaVinciHeuristicController('south', 7),
      north: new DaVinciHeuristicController('north', 11),
    }

    let guard = 0
    while (session.getSnapshot().result === null && guard < 1000) {
      guard += 1
      const player = session.getSnapshot().currentPlayer
      if (player === null) {
        break
      }
      if (!isDaVinciSeat(player)) {
        throw new Error(`非法席位：${player}`)
      }
      await runControllerTurn(session, controllers[player], new AbortController().signal)
    }

    expect(session.getSnapshot().result).not.toBeNull()
    expect(replayGame(seeded, session.getHistory())).toEqual(session.getState())
  })
})