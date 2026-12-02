import type { DecideContext, PlayerController, PlayerId } from '@/core/contracts/player'
import {
  UNO_COLORS,
  type UnoAction,
  type UnoCard,
  type UnoCardType,
  type UnoColor,
  type UnoObservation,
} from '../domain/types'

type PlayAction = Extract<UnoAction, { type: 'playCard' }>

const CARD_SCORE: Record<UnoCardType, number> = {
  wildDrawFour: 95,
  drawTwo: 85,
  skip: 75,
  reverse: 75,
  wild: 65,
  number: 0,
}

/**
 * UNO 的内置算法席位。只读取 Observation 与本回合合法动作：
 * - 能抓对手忘喊 UNO 就抓，能喊 UNO 就喊。
 * - 优先出罚抽 / 跳过类功能牌，其次是万能牌，数字牌从大到小出。
 * - 出万能牌时选择手里剩下最多的颜色。
 */
export class UnoHeuristicController implements PlayerController<UnoObservation, UnoAction> {
  readonly id: PlayerId

  constructor(id: PlayerId) {
    this.id = id
  }

  async decide(ctx: DecideContext<UnoObservation, UnoAction>): Promise<UnoAction> {
    const legal = ctx.legalActions

    const catchUno = legal.find((action) => action.type === 'catchUno')
    if (catchUno !== undefined) {
      return catchUno
    }

    const declareUno = legal.find((action) => action.type === 'declareUno')
    if (declareUno !== undefined) {
      return declareUno
    }

    const plays = legal.filter((action): action is PlayAction => action.type === 'playCard')
    if (plays.length > 0) {
      return pickPlay(plays, ctx.observation)
    }

    const draw = legal.find((action) => action.type === 'draw')
    if (draw !== undefined) {
      return draw
    }

    const pass = legal.find((action) => action.type === 'pass')
    if (pass !== undefined) {
      return pass
    }

    throw new Error(`UNO 算法席位没有可执行的动作：${ctx.playerId}`)
  }
}

function pickPlay(
  plays: readonly PlayAction[],
  observation: UnoObservation,
): PlayAction {
  const best = plays.reduce((current, candidate) =>
    cardScore(cardOf(candidate, observation)) > cardScore(cardOf(current, observation))
      ? candidate
      : current,
  )
  const card = cardOf(best, observation)

  if (card.color !== null) {
    return best
  }

  const color = pickWildColor(observation.hand, card.id)
  const action = plays.find(
    (candidate) => candidate.cardId === card.id && candidate.color === color,
  )
  if (action === undefined) {
    throw new Error(`万能牌缺少可用的颜色分支：${card.id}`)
  }
  return action
}

function cardOf(action: PlayAction, observation: UnoObservation): UnoCard {
  const card = observation.hand.find((item) => item.id === action.cardId)
  if (card === undefined) {
    throw new Error(`合法动作引用了不在手里的牌：${action.cardId}`)
  }
  return card
}

function cardScore(card: UnoCard): number {
  return card.type === 'number' ? 10 + (card.value ?? 0) : CARD_SCORE[card.type]
}

function pickWildColor(hand: readonly UnoCard[], wildCardId: string): UnoColor {
  const counts = new Map<UnoColor, number>(UNO_COLORS.map((color) => [color, 0]))
  for (const card of hand) {
    if (card.id === wildCardId || card.color === null) {
      continue
    }
    counts.set(card.color, (counts.get(card.color) ?? 0) + 1)
  }

  let best: UnoColor = UNO_COLORS[0]
  for (const color of UNO_COLORS) {
    if ((counts.get(color) ?? 0) > (counts.get(best) ?? 0)) {
      best = color
    }
  }
  return best
}