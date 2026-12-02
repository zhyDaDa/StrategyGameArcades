import { z } from 'zod'
import {
  refineSeatAi,
  refineSeatConfig,
  seatAiSchema,
  seatNameSchema,
  seatTypeSchema,
} from '@/presentation/match-setup/schema'
import type { SeatMatchConfig } from '@/presentation/match-setup/types'
import {
  UNO_MAX_PLAYERS,
  UNO_MIN_PLAYERS,
  UNO_SEATS,
  type UnoSeat,
} from '../domain/types'

/** 一局 UNO 的席位配置；2–6 人，席位可任意组合接入方式。 */
export type UnoMatchConfig = SeatMatchConfig<UnoSeat>

export const DEFAULT_UNO_MATCH_CONFIG: UnoMatchConfig = {
  seats: [
    { id: 'p1', type: 'human' },
    { id: 'p2', type: 'algorithm' },
  ],
  youSeat: 'p1',
}

const seatSchema = z.enum(UNO_SEATS)

export const unoMatchConfigSchema = z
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
      .min(UNO_MIN_PLAYERS)
      .max(UNO_MAX_PLAYERS),
    youSeat: seatSchema.nullable(),
  })
  .superRefine((config, ctx) => {
    const ids = config.seats.map((seat) => seat.id)
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['seats'],
        message: '席位的 id 不能重复',
      })
    }
    const expected = UNO_SEATS.slice(0, config.seats.length)
    if (ids.some((id, index) => id !== expected[index])) {
      ctx.addIssue({
        code: 'custom',
        path: ['seats'],
        message: '席位必须从玩家 1 起按顺序排列',
      })
    }
    config.seats.forEach((seat, index) => refineSeatAi(seat, ctx, ['seats', index, 'ai']))
    refineSeatConfig(config, ctx)
  })

export const UNO_RULES_SUMMARY =
  '108 张牌：红 / 黄 / 绿 / 蓝四色各有数字 0–9 与跳过、反转、罚抽两张，另有万能牌与万能 +4。支持 2–6 人，每人摸 7 张，按座位顺序轮流出与当前颜色或牌面相同的牌，也可以从牌堆抽一张；抽到的牌能出就打，否则停牌。双人局中「反转」等同于跳过；3 人以上反转会改变出牌方向。跳过、罚抽两张与万能 +4 会让下一位玩家失去回合，并轮到其后的玩家。万能 +4 只能在自己没有当前颜色牌时打出。手里只剩两张牌时先喊 UNO，再打出第二张；忘记喊而直接打出一张牌，接着行动的玩家可以选择抓 UNO，让自己罚抽两张。先出完手牌者获胜。'

/** 功能牌罚抽后，给 bot 留出看清抽牌数量的时间。 */
export const UNO_EFFECT_SETTLE_MS = 1400