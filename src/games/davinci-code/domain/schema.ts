import { z } from 'zod'
import { DAVINCI_COLORS, DAVINCI_MAX_RANK, DAVINCI_SEATS } from './types'

const seatSchema = z.enum(DAVINCI_SEATS)
const colorSchema = z.enum(DAVINCI_COLORS)

export const davinciTileSchema = z.object({
  id: z.string().min(1),
  color: colorSchema,
  rank: z.number().int().min(0).max(DAVINCI_MAX_RANK).nullable(),
  revealed: z.boolean(),
})

export const davinciGuessSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('number'),
    color: colorSchema,
    rank: z.number().int().min(0).max(DAVINCI_MAX_RANK),
  }),
  z.object({ kind: z.literal('joker') }),
])

export const davinciLastGuessSchema = z.object({
  seat: seatSchema,
  targetTileId: z.string().min(1),
  guess: davinciGuessSchema,
  correct: z.boolean(),
  penaltyTileId: z.string().min(1).nullable(),
})

export const davinciStateSchema = z.object({
  seed: z.number().int(),
  rows: z.object({
    south: z.array(davinciTileSchema),
    north: z.array(davinciTileSchema),
  }),
  piles: z.object({
    black: z.array(davinciTileSchema),
    white: z.array(davinciTileSchema),
  }),
  status: z.enum(['setup', 'playing', 'completed']),
  stage: z.enum(['setup', 'draw', 'place', 'guess']),
  currentSeat: seatSchema.nullable(),
  setupQueue: z.array(seatSchema),
  pending: z.object({ seat: seatSchema, tile: davinciTileSchema }).nullable(),
  drawnThisTurn: z
    .object({ seat: seatSchema, tileId: z.string().min(1) })
    .nullable(),
  correctGuessesThisTurn: z.number().int().min(0),
  lastGuess: davinciLastGuessSchema.nullable(),
  winner: seatSchema.nullable(),
})

export const davinciActionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('positionJoker'),
    tileId: z.string().min(1),
    index: z.number().int().min(0),
  }),
  z.object({ type: z.literal('setupReady') }),
  z.object({ type: z.literal('draw'), color: colorSchema }),
  z.object({ type: z.literal('placePending'), index: z.number().int().min(0) }),
  z.object({
    type: z.literal('guess'),
    targetTileId: z.string().min(1),
    guess: davinciGuessSchema,
  }),
  z.object({ type: z.literal('stopGuessing') }),
])