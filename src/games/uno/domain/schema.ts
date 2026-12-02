import { z } from 'zod'
import {
  UNO_CARD_TYPES,
  UNO_COLORS,
  UNO_DIRECTIONS,
  UNO_MAX_PLAYERS,
  UNO_MIN_PLAYERS,
  UNO_SEATS,
} from './types'

const seatSchema = z.enum(UNO_SEATS)
const colorSchema = z.enum(UNO_COLORS)
const cardTypeSchema = z.enum(UNO_CARD_TYPES)

export const unoCardSchema = z
  .object({
    id: z.string().min(1),
    color: colorSchema.nullable(),
    type: cardTypeSchema,
    value: z.number().int().min(0).max(9).nullable(),
  })
  .superRefine((card, ctx) => {
    if (card.type === 'number') {
      if (card.color === null || card.value === null) {
        ctx.addIssue({
          code: 'custom',
          message: '数字牌必须有颜色与 0–9 的数值',
        })
      }
      return
    }
    if (card.type === 'wild' || card.type === 'wildDrawFour') {
      if (card.color !== null || card.value !== null) {
        ctx.addIssue({
          code: 'custom',
          message: '万能牌不能携带颜色或数值',
        })
      }
      return
    }
    if (card.color === null || card.value !== null) {
      ctx.addIssue({
        code: 'custom',
        message: '功能牌必须有颜色且没有数值',
      })
    }
  })

export const unoLastPlaySchema = z.object({
  seat: seatSchema,
  card: unoCardSchema,
  declaredColor: colorSchema.nullable(),
  skippedSeat: seatSchema.nullable(),
  drawnSeat: seatSchema.nullable(),
  drawnCount: z.number().int().min(0).max(4),
})

const seatListSchema = z
  .array(seatSchema)
  .min(UNO_MIN_PLAYERS)
  .max(UNO_MAX_PLAYERS)
  .refine((seats) => new Set(seats).size === seats.length, {
    message: '席位不能重复',
  })

export const unoStateSchema = z.object({
  seed: z.number().int(),
  rngState: z.number().int().min(0),
  seats: seatListSchema,
  direction: z.enum(UNO_DIRECTIONS),
  hands: z.object({
    p1: z.array(unoCardSchema),
    p2: z.array(unoCardSchema),
    p3: z.array(unoCardSchema),
    p4: z.array(unoCardSchema),
    p5: z.array(unoCardSchema),
    p6: z.array(unoCardSchema),
  }),
  drawPile: z.array(unoCardSchema),
  discardPile: z.array(unoCardSchema).min(1),
  currentColor: colorSchema,
  currentSeat: seatSchema.nullable(),
  status: z.enum(['playing', 'completed']),
  drawnCardId: z.string().min(1).nullable(),
  unoDeclaredBy: seatSchema.nullable(),
  unoPendingSeat: seatSchema.nullable(),
  lastPlay: unoLastPlaySchema.nullable(),
  winner: seatSchema.nullable(),
})

export const unoActionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('playCard'),
    cardId: z.string().min(1),
    color: colorSchema.optional(),
  }),
  z.object({ type: z.literal('draw') }),
  z.object({ type: z.literal('pass') }),
  z.object({ type: z.literal('declareUno') }),
  z.object({ type: z.literal('catchUno') }),
])