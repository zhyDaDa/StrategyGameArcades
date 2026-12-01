import { z } from 'zod'
import {
  refineSeatAi,
  refineSeatConfig,
  seatAiSchema,
  seatNameSchema,
  seatTypeSchema,
} from '@/presentation/match-setup/schema'
import type { SeatMatchConfig } from '@/presentation/match-setup/types'
import { DAVINCI_SEATS, type DaVinciSeat } from '../domain/types'

/** 一局达芬奇密码的席位配置；席位可任意组合接入方式。 */
export type DaVinciMatchConfig = SeatMatchConfig<DaVinciSeat>

export const DEFAULT_DAVINCI_MATCH_CONFIG: DaVinciMatchConfig = {
  seats: [
    { id: 'south', type: 'human' },
    { id: 'north', type: 'algorithm' },
  ],
  youSeat: 'south',
}

const seatSchema = z.enum(DAVINCI_SEATS)

export const davinciMatchConfigSchema = z
  .object({
    seats: z
      .array(
        z.object({
          id: seatSchema,
          type: seatTypeSchema,
          name: seatNameSchema,
          ai: seatAiSchema,
        }),
      )
      .length(2),
    youSeat: seatSchema.nullable(),
  })
  .superRefine((config, ctx) => {
    if (config.seats[0]?.id !== 'south' || config.seats[1]?.id !== 'north') {
      ctx.addIssue({
        code: 'custom',
        path: ['seats'],
        message: '席位必须按下方、上方顺序排列',
      })
    }
    config.seats.forEach((seat, index) => refineSeatAi(seat, ctx, ['seats', index, 'ai']))
    refineSeatConfig(config, ctx)
  })

export const DAVINCI_RULES_SUMMARY =
  '26 张牌：黑 0–11、白 0–11 各一套，另有黑 / 白鬼牌各一张；白牌大于同数值黑牌（黑0 < 白0 < 黑1 < 白1 … < 白11）。每人 4 张暗牌按数值从左到右升序排列，鬼牌（横线）可放在任意位置。每回合先抽一张放好，再猜对方一张暗牌的颜色与数值，或直接猜鬼牌；猜对翻开并可继续猜，猜错则回合结束，且自己本回合抽到的牌会被公开。先猜穿对方全部暗牌者获胜。'

/**
 * 一次猜牌后，对手（bot）至少要等这么久才行动，留出看清翻转、代价牌与结果的时间。
 * 与 bot 的最短思考时间重叠（取较大值），人类回合不受影响。
 */
export const DAVINCI_GUESS_SETTLE_MS = 3000