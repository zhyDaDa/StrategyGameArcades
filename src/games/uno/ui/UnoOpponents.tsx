import { motion } from 'motion/react'
import { PlayerBadge } from '@/components/game/PlayerBadge/PlayerBadge'
import { motionTokens } from '@/presentation/motion/tokens'
import { cn } from '@/shared/utils/cn'
import type { UnoSeat } from '../domain/types'
import { unoSeatPlayerMeta } from '../seat-meta'
import { UnoCardBack } from './UnoCardBack'
import { UnoTurnHighlight } from './UnoTurnHighlight'
import type { UnoOpponentView } from './uno-view-model'

const TILT_CLASSES = ['-rotate-3', '-rotate-1', 'rotate-0', 'rotate-1', 'rotate-3'] as const
const MAX_VISIBLE_BACKS = 5

export interface UnoOpponentsProps {
  readonly opponents: readonly UnoOpponentView[]
  readonly thinkingSeat: UnoSeat | null
}

/** 其他玩家：只公开手牌数量；轮到谁、谁忘了喊 UNO 都直接写成名字。 */
export function UnoOpponents({ opponents, thinkingSeat }: UnoOpponentsProps) {
  if (opponents.length === 0) {
    return null
  }

  return (
    <section
      aria-label="其他玩家"
      className={cn(
        'grid gap-3',
        opponents.length === 1 ? 'grid-cols-1' : 'sm:grid-cols-2 xl:grid-cols-3',
      )}
    >
      {opponents.map((opponent) => {
        const meta = unoSeatPlayerMeta(opponent.seat)
        const thinking = thinkingSeat === opponent.seat

        return (
          <div
            key={opponent.seat}
            className="relative flex flex-col gap-3 rounded-xl border bg-card px-4 py-3"
          >
            {opponent.isCurrent ? <UnoTurnHighlight /> : null}
            <div className="flex min-w-0 items-center gap-2">
              <PlayerBadge symbol={meta.symbol} color={meta.color} />
              <span className="truncate text-sm font-medium">{opponent.name}</span>
              <span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">
                {opponent.handCount} 张
              </span>
            </div>

            <div className="flex min-h-8 items-center justify-between gap-2">
              <div className="flex items-center">
                {Array.from(
                  { length: Math.min(opponent.handCount, MAX_VISIBLE_BACKS) },
                  (_, index) => (
                    <div
                      key={index}
                      className={cn(
                        'relative aspect-[5/7] w-7',
                        TILT_CLASSES[index % TILT_CLASSES.length],
                        index > 0 && '-ml-2.5',
                      )}
                    >
                      <UnoCardBack className="shadow-sm" />
                    </div>
                  ),
                )}
                {opponent.handCount > MAX_VISIBLE_BACKS ? (
                  <span className="ml-1.5 text-xs text-muted-foreground">
                    +{opponent.handCount - MAX_VISIBLE_BACKS}
                  </span>
                ) : null}
                {opponent.handCount === 0 ? (
                  <span className="text-xs text-muted-foreground">已出完</span>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {opponent.unoPending ? (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={motionTokens.spring.pop}
                    className="rounded-full bg-[#b0453b] px-2 py-0.5 text-[0.65rem] font-black tracking-[0.08em] text-white"
                  >
                    可抓 UNO
                  </motion.span>
                ) : null}
                {thinking ? (
                  <span className="text-xs text-muted-foreground">思考中…</span>
                ) : opponent.isCurrent ? (
                  <span className="text-xs font-medium text-primary">当前回合</span>
                ) : null}
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}