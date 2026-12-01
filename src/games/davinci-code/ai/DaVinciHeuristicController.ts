import type { DecideContext, PlayerController, PlayerId } from '@/core/contracts/player'
import { otherSeat, rankKey, createSeededRandom, legalInsertIndices } from '../domain/rules'
import {
  DAVINCI_COLORS,
  DAVINCI_MAX_RANK,
  type DaVinciAction,
  type DaVinciColor,
  type DaVinciGuess,
  type DaVinciObservation,
  type DaVinciObservedTile,
  type DaVinciSeat,
} from '../domain/types'

const MAX_KEY = rankKey('white', DAVINCI_MAX_RANK)

interface GuessCandidate {
  readonly index: number
  readonly guesses: readonly DaVinciGuess[]
}

/**
 * 达芬奇密码的内置算法席位。只读取 Observation：
 * - 摆牌阶段直接完成（默认把鬼牌放在行尾）。
 * - 抽牌优先抽剩余更多的一堆；数字牌落点由规则吸附，鬼牌随机插入。
 * - 猜牌用「已公开邻居 + 已知身份」缩小候选，挑候选最少的牌下手。
 */
export class DaVinciHeuristicController implements PlayerController<DaVinciObservation, DaVinciAction> {
  readonly id: PlayerId

  private readonly random: () => number

  constructor(id: PlayerId, seed?: number) {
    this.id = id
    this.random = seed === undefined ? Math.random : createSeededRandom(seed)
  }

  async decide(ctx: DecideContext<DaVinciObservation, DaVinciAction>): Promise<DaVinciAction> {
    const observation = ctx.observation
    const seat = observation.viewer

    switch (observation.stage) {
      case 'setup':
        return { type: 'setupReady' }
      case 'draw':
        return decideDraw(observation, this.random)
      case 'place':
        return decidePlace(observation, this.random)
      case 'guess':
        return decideGuess(observation, seat, this.random)
    }
  }
}

function decideDraw(observation: DaVinciObservation, random: () => number): DaVinciAction {
  const { black, white } = observation.pileCounts
  if (black === 0 && white > 0) {
    return { type: 'draw', color: 'white' }
  }
  if (white === 0 && black > 0) {
    return { type: 'draw', color: 'black' }
  }
  if (black === white) {
    return { type: 'draw', color: random() < 0.5 ? 'black' : 'white' }
  }
  return { type: 'draw', color: black > white ? 'black' : 'white' }
}

function decidePlace(observation: DaVinciObservation, random: () => number): DaVinciAction {
  const pending = observation.pending
  if (pending === null) {
    throw new Error('没有待放置的牌。')
  }
  const legal = legalInsertIndices(observation.rows[observation.viewer], pending)
  // 鬼牌所有缝隙都合法；数字牌通常只有一个落点，鬼牌夹在中间时有两个。
  return { type: 'placePending', index: legal[Math.floor(random() * legal.length)] }
}

function decideGuess(
  observation: DaVinciObservation,
  seat: DaVinciSeat,
  random: () => number,
): DaVinciAction {
  const opponent = otherSeat(seat)
  const opponentRow = observation.rows[opponent]

  const knownKeys = new Set<number>()
  const knownJokerColors = new Set<DaVinciColor>()
  for (const tile of [...observation.rows[seat], ...opponentRow]) {
    if (tile.hidden) {
      continue
    }
    if (tile.isJoker === true && tile.color !== null) {
      knownJokerColors.add(tile.color)
    } else if (tile.color !== null && tile.rank !== null) {
      knownKeys.add(rankKey(tile.color, tile.rank))
    }
  }

  const allGuesses = buildNumberGuesses()
  const unknownKeys = [...allGuesses.keys()].filter((key) => !knownKeys.has(key))

  let best: GuessCandidate | null = null
  for (let index = 0; index < opponentRow.length; index += 1) {
    if (!opponentRow[index].hidden) {
      continue
    }
    // 牌背公开颜色：这张暗牌只可能是该颜色的数字，或该颜色的那一张鬼牌。
    const color = opponentRow[index].color
    const jokerAvailable = color !== null && !knownJokerColors.has(color)
    const guesses = collectCandidates(
      opponentRow,
      index,
      color,
      unknownKeys,
      allGuesses,
      jokerAvailable,
    )
    if (best === null || guesses.length < best.guesses.length) {
      best = { index, guesses }
    }
  }

  if (best === null) {
    throw new Error('对方没有可以猜测的暗牌。')
  }

  const target = opponentRow[best.index]
  return {
    type: 'guess',
    targetTileId: target.id,
    guess: pickGuess(best.guesses, random),
  }
}

function buildNumberGuesses(): Map<number, DaVinciGuess> {
  const guesses = new Map<number, DaVinciGuess>()
  for (const color of DAVINCI_COLORS) {
    for (let rank = 0; rank <= DAVINCI_MAX_RANK; rank += 1) {
      guesses.set(rankKey(color, rank), { kind: 'number', color, rank })
    }
  }
  return guesses
}

function collectCandidates(
  row: readonly DaVinciObservedTile[],
  index: number,
  color: DaVinciColor | null,
  unknownKeys: readonly number[],
  allGuesses: ReadonlyMap<number, DaVinciGuess>,
  jokerAvailable: boolean,
): readonly DaVinciGuess[] {
  let lower = -1
  let upper = MAX_KEY + 1

  for (let cursor = 0; cursor < row.length; cursor += 1) {
    const tile = row[cursor]
    if (tile.hidden || tile.color === null || tile.rank === null) {
      continue
    }
    const key = rankKey(tile.color, tile.rank)
    if (cursor < index) {
      lower = Math.max(lower, key)
    } else if (cursor > index) {
      upper = Math.min(upper, key)
    }
  }

  const guesses: DaVinciGuess[] = []
  for (const key of unknownKeys) {
    if (key <= lower || key >= upper) {
      continue
    }
    const guess = allGuesses.get(key)
    if (guess === undefined || (color !== null && guess.kind === 'number' && guess.color !== color)) {
      continue
    }
    guesses.push(guess)
  }
  if (jokerAvailable) {
    guesses.push({ kind: 'joker' })
  }

  if (guesses.length === 0) {
    // 约束与已知信息冲突（理论上不应发生）：退化为该颜色的 0，保证回合能结束。
    guesses.push({ kind: 'number', color: color ?? 'black', rank: 0 })
  }
  return guesses
}

function pickGuess(guesses: readonly DaVinciGuess[], random: () => number): DaVinciGuess {
  if (guesses.length === 1) {
    return guesses[0]
  }
  return guesses[Math.floor(random() * guesses.length)]
}