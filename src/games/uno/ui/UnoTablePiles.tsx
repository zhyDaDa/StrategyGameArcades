import { AnimatePresence, motion } from 'motion/react'
import { PlayingCard } from '@/components/game/PlayingCard'
import { Button } from '@/components/ui/button'
import { motionTokens } from '@/presentation/motion/tokens'
import { PLAYER_SEAT_META } from '@/presentation/player-seats/player-seats'
import type { UnoCard, UnoColor } from '../domain/types'
import { UnoCardBack } from './UnoCardBack'
import { toUnoCardFace } from './uno-card-face'
import { UNO_COLOR_LABEL } from './uno-view-model'

export interface UnoTablePilesProps {
  readonly drawPileCount: number
  readonly discardTop: UnoCard | null
  readonly currentColor: UnoColor
  readonly canDraw: boolean
  readonly canPass: boolean
  readonly onDraw: () => void
  readonly onPass: () => void
}

/** 牌桌中央：抽牌堆、弃牌顶牌与当前颜色。 */
export function UnoTablePiles({
  drawPileCount,
  discardTop,
  currentColor,
  canDraw,
  canPass,
  onDraw,
  onPass,
}: UnoTablePilesProps) {
  const colorMeta = PLAYER_SEAT_META[currentColor]

  return (
    <section
      aria-label="牌桌"
      className="flex flex-wrap items-center justify-center gap-8 rounded-xl border bg-card px-6 py-8 sm:gap-14"
    >
      <div className="flex flex-col items-center gap-2">
        <span className="text-[0.65rem] font-medium tracking-[0.2em] text-muted-foreground">
          DRAW / 牌堆
        </span>
        <button
          type="button"
          onClick={onDraw}
          disabled={!canDraw}
          aria-label={`抽牌，牌堆剩余 ${drawPileCount} 张`}
          className="group relative aspect-[5/7] w-16 rounded-[7%] transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-default disabled:hover:translate-y-0"
        >
          <div className="absolute inset-0 translate-x-1 translate-y-1 rotate-2">
            <UnoCardBack />
          </div>
          <div className="absolute inset-0 -translate-x-1 -translate-y-1 -rotate-2">
            <UnoCardBack />
          </div>
          <div className="absolute inset-0">
            <UnoCardBack />
          </div>
          <span className="absolute -right-2 -bottom-2 rounded-full border bg-background px-1.5 py-0.5 text-[0.65rem] font-semibold tabular-nums">
            {drawPileCount}
          </span>
          {canDraw ? (
            <span className="pointer-events-none absolute top-full left-1/2 z-10 mt-2 -translate-x-1/2 rounded-md border bg-popover px-2 py-1 text-xs font-medium whitespace-nowrap text-popover-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              点击抽牌
            </span>
          ) : null}
        </button>
      </div>

      <div className="flex flex-col items-center gap-2">
        <span className="text-[0.65rem] font-medium tracking-[0.2em] text-muted-foreground">
          DISCARD / 弃牌堆
        </span>
        <div className="relative aspect-[5/7] w-28">
          <AnimatePresence initial={false}>
            {discardTop === null ? (
              <div className="absolute inset-0 rounded-[7%] border border-dashed" />
            ) : (
              <motion.div
                key={discardTop.id}
                initial={{ scale: 0.86, opacity: 0, rotate: -4 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={motionTokens.spring.pop}
                className="absolute inset-0 @container"
              >
                <PlayingCard
                  id={discardTop.id}
                  face={toUnoCardFace(discardTop)}
                  size="md"
                  faceUp
                  inspectable
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <span className="text-[0.65rem] font-medium tracking-[0.2em] text-muted-foreground">
          COLOR / 当前颜色
        </span>
        <div className="flex items-center gap-2 rounded-full border px-3 py-1.5">
          <svg aria-hidden="true" viewBox="0 0 10 10" className="size-3.5">
            <circle cx="5" cy="5" r="5" fill={colorMeta.color} />
          </svg>
          <span className="text-sm font-medium">{UNO_COLOR_LABEL[currentColor]}</span>
        </div>
        {canPass ? (
          <Button variant="outline" size="sm" onClick={onPass}>
            停牌 · 保留这张
          </Button>
        ) : null}
      </div>
    </section>
  )
}