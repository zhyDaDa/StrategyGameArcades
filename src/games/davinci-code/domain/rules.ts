import type { Transition } from '@/core/contracts/game'
import {
  DAVINCI_COLORS,
  DAVINCI_MAX_RANK,
  type DaVinciAction,
  type DaVinciColor,
  type DaVinciEvent,
  type DaVinciGuess,
  type DaVinciLastGuess,
  type DaVinciRankedTile,
  type DaVinciSeat,
  type DaVinciState,
  type DaVinciTile,
} from './types'

/** 先手与初始摆牌都从下方席位开始。 */
export const FIRST_SEAT: DaVinciSeat = 'south'

export const RANKS: readonly number[] = Array.from(
  { length: DAVINCI_MAX_RANK + 1 },
  (_, index) => index,
)

export function otherSeat(seat: DaVinciSeat): DaVinciSeat {
  return seat === 'south' ? 'north' : 'south'
}

export function isDaVinciSeat(value: string): value is DaVinciSeat {
  return value === 'south' || value === 'north'
}

/** 数值顺序：黑 0 < 白 0 < 黑 1 < 白 1 < … < 黑 11 < 白 11。 */
export function rankKey(color: DaVinciColor, rank: number): number {
  return color === 'black' ? rank * 2 : rank * 2 + 1
}

function numberKey(tile: DaVinciTile): number {
  if (tile.rank === null) {
    throw new Error(`鬼牌没有数值顺序：${tile.id}`)
  }
  return rankKey(tile.color, tile.rank)
}

function buildDeck(): DaVinciTile[] {
  const tiles: DaVinciTile[] = []
  for (const color of DAVINCI_COLORS) {
    for (const rank of RANKS) {
      tiles.push({ id: `${color}-${rank}`, color, rank, revealed: false })
    }
    tiles.push({ id: `${color}-joker`, color, rank: null, revealed: false })
  }
  return tiles
}

/** mulberry32：小而确定的 PRNG，保证同一 seed 的发牌结果可复现。 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: T[], rng: () => number): void {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const swap = items[i]
    items[i] = items[j]
    items[j] = swap
  }
}

/** 数字牌按数值升序排列，鬼牌默认追加到末尾，供摆牌阶段再调整。 */
function buildInitialRow(hand: readonly DaVinciTile[]): readonly DaVinciTile[] {
  const numbers = hand
    .filter((tile) => tile.rank !== null)
    .slice()
    .sort((a, b) => numberKey(a) - numberKey(b))
  const jokers = hand.filter((tile) => tile.rank === null)
  return [...numbers, ...jokers]
}

function insertAt(
  row: readonly DaVinciTile[],
  index: number,
  tile: DaVinciTile,
): readonly DaVinciTile[] {
  return [...row.slice(0, index), tile, ...row.slice(index)]
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function rankKeyOf(tile: DaVinciRankedTile): number | null {
  if (tile.color === null || tile.rank === null) {
    return null
  }
  return rankKey(tile.color, tile.rank)
}

/**
 * 数字牌在当前牌行里的全部合法插入缝隙；鬼牌可插入任意缝隙。
 * 鬼牌不参与数值排序，因此夹在两张数字牌之间的鬼牌左右两侧都合法。
 * 传进来的牌行必须是自己数值已知的牌行（隐藏对手牌会被当作鬼牌跳过）。
 */
export function legalInsertIndices(
  row: readonly DaVinciRankedTile[],
  tile: DaVinciRankedTile,
): readonly number[] {
  if (tile.rank === null) {
    return Array.from({ length: row.length + 1 }, (_, index) => index)
  }
  const key = rankKeyOf(tile)
  if (key === null) {
    throw new Error('数字牌缺少颜色，无法计算落点。')
  }

  const keys = row.map(rankKeyOf)
  const indices: number[] = []
  for (let index = 0; index <= row.length; index += 1) {
    let before: number | null = null
    for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
      if (keys[cursor] !== null) {
        before = keys[cursor]
        break
      }
    }
    let after: number | null = null
    for (let cursor = index; cursor < row.length; cursor += 1) {
      if (keys[cursor] !== null) {
        after = keys[cursor]
        break
      }
    }
    if ((before === null || before < key) && (after === null || key < after)) {
      indices.push(index)
    }
  }
  return indices
}

/** 在行内移动鬼牌；`gapIndex` 是「去掉这张牌之前」的插入缝隙。 */
export function moveJokerWithinRow(
  row: readonly DaVinciTile[],
  tileId: string,
  gapIndex: number,
): readonly DaVinciTile[] {
  const from = row.findIndex((tile) => tile.id === tileId)
  if (from < 0) {
    throw new Error(`牌行里没有这张牌：${tileId}`)
  }
  const tile = row[from]
  const without = row.filter((_, index) => index !== from)
  const target = clamp(from < gapIndex ? gapIndex - 1 : gapIndex, 0, without.length)
  return insertAt(without, target, tile)
}

export function createInitialState(seed?: number): DaVinciState {
  const resolvedSeed = seed ?? Math.floor(Math.random() * 0x7fffffff)
  const rng = createSeededRandom(resolvedSeed)
  const deck = buildDeck()
  shuffle(deck, rng)

  const southHand = deck.splice(0, 4)
  const northHand = deck.splice(0, 4)
  const blackPile = deck.filter((tile) => tile.color === 'black')
  const whitePile = deck.filter((tile) => tile.color === 'white')

  const rows: Record<DaVinciSeat, readonly DaVinciTile[]> = {
    south: buildInitialRow(southHand),
    north: buildInitialRow(northHand),
  }

  // 双方都必须经过摆牌阶段：即便没有鬼牌也要确认一次，
// 否则「谁进入了摆牌」本身就暴露了是否抽到鬼牌。
  const setupQueue: readonly DaVinciSeat[] = [FIRST_SEAT, otherSeat(FIRST_SEAT)]

  return {
    seed: resolvedSeed,
    rows,
    piles: { black: blackPile, white: whitePile },
    status: 'setup',
    stage: 'setup',
    currentSeat: FIRST_SEAT,
    setupQueue,
    pending: null,
    drawnThisTurn: null,
    correctGuessesThisTurn: 0,
    lastGuess: null,
    winner: null,
  }
}

function drawOrGuess(state: DaVinciState): DaVinciState['stage'] {
  return state.piles.black.length === 0 && state.piles.white.length === 0 ? 'guess' : 'draw'
}

function assertPlaying(state: Readonly<DaVinciState>, seat: DaVinciSeat): void {
  if (state.status === 'completed') {
    throw new Error('对局已结束。')
  }
  if (state.currentSeat !== seat) {
    throw new Error(`当前轮到 ${state.currentSeat ?? '无'}，不是 ${seat}。`)
  }
}

function assertSetup(state: Readonly<DaVinciState>, seat: DaVinciSeat): void {
  assertPlaying(state, seat)
  if (state.status !== 'setup' || state.stage !== 'setup') {
    throw new Error('当前不在摆牌阶段。')
  }
}

/**
 * 唯一的合法性判定入口：Session 用它做提交前检查，`applyAction` 再用它兜底。
 * 猜牌阶段允许猜测任意颜色 / 数值（猜错只会结束回合），因此不预先枚举可能性。
 */
export function assertLegalAction(
  state: Readonly<DaVinciState>,
  seat: DaVinciSeat,
  action: DaVinciAction,
): void {
  assertPlaying(state, seat)
  switch (action.type) {
    case 'positionJoker': {
      assertSetup(state, seat)
      const row = state.rows[seat]
      const tile = row.find((item) => item.id === action.tileId)
      if (tile === undefined || tile.rank !== null) {
        throw new Error('只能移动自己牌行里的鬼牌。')
      }
      if (action.index < 0 || action.index > row.length) {
        throw new Error('鬼牌落点超出牌行范围。')
      }
      return
    }
    case 'setupReady': {
      assertSetup(state, seat)
      if (state.setupQueue[0] !== seat) {
        throw new Error('还未轮到你摆牌。')
      }
      return
    }
    case 'draw': {
      if (state.stage !== 'draw') {
        throw new Error('当前不是抽牌阶段。')
      }
      if (state.piles[action.color].length === 0) {
        throw new Error('该牌堆已经抽空。')
      }
      return
    }
    case 'placePending': {
      if (state.stage !== 'place') {
        throw new Error('当前没有待放置的牌。')
      }
      const pending = state.pending
      if (pending === null || pending.seat !== seat) {
        throw new Error('当前没有属于你的待放置牌。')
      }
      if (!legalInsertIndices(state.rows[seat], pending.tile).includes(action.index)) {
        throw new Error('放置位置会打乱数字牌的升序，或超出牌行范围。')
      }
      return
    }
    case 'guess': {
      if (state.stage !== 'guess') {
        throw new Error('当前不是猜牌阶段。')
      }
      const opponent = otherSeat(seat)
      const target = state.rows[opponent].find((tile) => tile.id === action.targetTileId)
      if (target === undefined) {
        throw new Error('猜测目标不在对方牌行中。')
      }
      if (target.revealed) {
        throw new Error('这张牌已经公开，不能重复猜测。')
      }
      return
    }
    case 'stopGuessing': {
      if (state.stage !== 'guess') {
        throw new Error('当前不是猜牌阶段。')
      }
      if (state.correctGuessesThisTurn <= 0) {
        throw new Error('本回合尚未猜对，不能结束回合。')
      }
      return
    }
  }
}

export function isLegalAction(
  state: Readonly<DaVinciState>,
  seat: DaVinciSeat,
  action: DaVinciAction,
): boolean {
  try {
    assertLegalAction(state, seat, action)
    return true
  } catch {
    return false
  }
}

export function isGuessCorrect(target: DaVinciTile, guess: DaVinciGuess): boolean {
  if (guess.kind === 'joker') {
    return target.rank === null
  }
  return target.rank !== null && target.color === guess.color && target.rank === guess.rank
}

function revealTile(row: readonly DaVinciTile[], tileId: string): readonly DaVinciTile[] {
  return row.map((tile) => (tile.id === tileId ? { ...tile, revealed: true } : tile))
}

function finishTurn(
  state: Readonly<DaVinciState>,
  seat: DaVinciSeat,
  events: DaVinciEvent[],
): Transition<DaVinciState, DaVinciEvent> {
  const next = otherSeat(seat)
  return {
    state: {
      ...state,
      currentSeat: next,
      stage: drawOrGuess(state),
      correctGuessesThisTurn: 0,
      pending: null,
      drawnThisTurn: null,
    },
    events: [...events, { type: 'turn.changed', seat: next }],
  }
}

export function applyAction(
  state: Readonly<DaVinciState>,
  seat: DaVinciSeat,
  action: DaVinciAction,
): Transition<DaVinciState, DaVinciEvent> {
  assertLegalAction(state, seat, action)

  switch (action.type) {
    case 'positionJoker': {
      const row = state.rows[seat]
      return {
        state: { ...state, rows: { ...state.rows, [seat]: moveJokerWithinRow(row, action.tileId, action.index) } },
        events: [],
      }
    }
    case 'setupReady': {
      const queue = state.setupQueue.slice(1)
      if (queue.length > 0) {
        return {
          state: { ...state, setupQueue: queue, currentSeat: queue[0], stage: 'setup' },
          events: [{ type: 'setup.ready', seat }],
        }
      }
      const playing: DaVinciState = {
        ...state,
        status: 'playing',
        setupQueue: [],
        currentSeat: FIRST_SEAT,
        stage: 'draw',
        correctGuessesThisTurn: 0,
        pending: null,
        drawnThisTurn: null,
      }
      return {
        state: { ...playing, stage: drawOrGuess(playing) },
        events: [{ type: 'setup.ready', seat }],
      }
    }
    case 'draw': {
      const pile = state.piles[action.color]
      const tile = pile[0]
      if (tile === undefined) {
        throw new Error('该牌堆已经抽空。')
      }
      return {
        state: {
          ...state,
          piles: { ...state.piles, [action.color]: pile.slice(1) },
          pending: { seat, tile },
          drawnThisTurn: { seat, tileId: tile.id },
          stage: 'place',
        },
        events: [{ type: 'tile.drawn', seat, color: action.color, tileId: tile.id }],
      }
    }
    case 'placePending': {
      const pending = state.pending
      if (pending === null) {
        throw new Error('当前没有待放置的牌。')
      }
      const row = state.rows[seat]
      const tile = pending.tile
      return {
        state: {
          ...state,
          rows: { ...state.rows, [seat]: insertAt(row, action.index, tile) },
          pending: null,
          stage: 'guess',
          correctGuessesThisTurn: 0,
        },
        events: [{ type: 'tile.placed', seat, tileId: tile.id }],
      }
    }
    case 'guess': {
      const opponent = otherSeat(seat)
      const target = state.rows[opponent].find((tile) => tile.id === action.targetTileId)
      if (target === undefined) {
        throw new Error('猜测目标不在对方牌行中。')
      }
      const correct = isGuessCorrect(target, action.guess)
      const events: DaVinciEvent[] = [
        { type: 'guess.made', seat, targetTileId: target.id, guess: action.guess, correct },
      ]

      if (!correct) {
        // 猜错惩罚：自己本回合刚抽到的那张牌被公开。
        const penaltyTileId =
          state.drawnThisTurn !== null && state.drawnThisTurn.seat === seat
            ? state.drawnThisTurn.tileId
            : null
        const lastGuess: DaVinciLastGuess = {
          seat,
          targetTileId: target.id,
          guess: action.guess,
          correct,
          penaltyTileId,
        }

        const rows =
          penaltyTileId === null
            ? state.rows
            : { ...state.rows, [seat]: revealTile(state.rows[seat], penaltyTileId) }
        if (penaltyTileId !== null) {
          events.push({ type: 'tile.revealed', seat, tileId: penaltyTileId })
        }
        const next: DaVinciState = { ...state, rows, lastGuess }

        // 惩罚牌可能凑齐自己最后一张暗牌：全部公开即判负。
        if (rows[seat].every((tile) => tile.revealed)) {
          events.push({ type: 'game.finished', winner: opponent })
          return {
            state: {
              ...next,
              status: 'completed',
              currentSeat: null,
              pending: null,
              correctGuessesThisTurn: 0,
              drawnThisTurn: null,
              winner: opponent,
            },
            events,
          }
        }

        return finishTurn(next, seat, events)
      }

      const lastGuess: DaVinciLastGuess = {
        seat,
        targetTileId: target.id,
        guess: action.guess,
        correct,
        penaltyTileId: null,
      }

      const revealedRow = revealTile(state.rows[opponent], target.id)
      const rows = { ...state.rows, [opponent]: revealedRow }
      events.push({ type: 'tile.revealed', seat: opponent, tileId: target.id })

      if (revealedRow.every((tile) => tile.revealed)) {
        events.push({ type: 'game.finished', winner: seat })
        return {
          state: {
            ...state,
            rows,
            status: 'completed',
            stage: 'guess',
            currentSeat: null,
            pending: null,
            correctGuessesThisTurn: 0,
            drawnThisTurn: null,
            lastGuess,
            winner: seat,
          },
          events,
        }
      }

      return {
        state: {
          ...state,
          rows,
          correctGuessesThisTurn: state.correctGuessesThisTurn + 1,
          lastGuess,
        },
        events,
      }
    }
    case 'stopGuessing': {
      return finishTurn(state, seat, [])
    }
  }
}

/** 按规则列出当前席位的合法动作；用于 AI 试运行与测试。 */
export function listLegalActions(
  state: Readonly<DaVinciState>,
  seat: DaVinciSeat,
): readonly DaVinciAction[] {
  if (state.status === 'completed' || state.currentSeat !== seat) {
    return []
  }

  if (state.status === 'setup' && state.stage === 'setup') {
    const row = state.rows[seat]
    const actions: DaVinciAction[] = [{ type: 'setupReady' }]
    for (const tile of row) {
      if (tile.rank === null) {
        for (let index = 0; index <= row.length; index += 1) {
          actions.push({ type: 'positionJoker', tileId: tile.id, index })
        }
      }
    }
    return actions
  }

  if (state.stage === 'draw') {
    return DAVINCI_COLORS.filter((color) => state.piles[color].length > 0).map((color) => ({
      type: 'draw' as const,
      color,
    }))
  }

  if (state.stage === 'place') {
    const pending = state.pending
    if (pending === null || pending.seat !== seat) {
      return []
    }
    return legalInsertIndices(state.rows[seat], pending.tile).map((index) => ({
      type: 'placePending' as const,
      index,
    }))
  }

  if (state.stage === 'guess') {
    const opponent = otherSeat(seat)
    const actions: DaVinciAction[] = []
    for (const tile of state.rows[opponent]) {
      if (tile.revealed) {
        continue
      }
      for (const color of DAVINCI_COLORS) {
        for (const rank of RANKS) {
          actions.push({ type: 'guess', targetTileId: tile.id, guess: { kind: 'number', color, rank } })
        }
      }
      actions.push({ type: 'guess', targetTileId: tile.id, guess: { kind: 'joker' } })
    }
    if (state.correctGuessesThisTurn > 0) {
      actions.push({ type: 'stopGuessing' })
    }
    return actions
  }

  return []
}