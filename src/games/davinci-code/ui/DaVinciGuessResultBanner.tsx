import { motion } from 'motion/react'
import { fadeInUp } from '@/presentation/motion/presets'
import { cn } from '@/shared/utils/cn'
import type { DaVinciSeat } from '../domain/types'
import {
  relativeLabel,
  seatLabel,
  type DaVinciGuessResultView,
} from './davinci-view-model'

export interface DaVinciGuessResultBannerProps {
  readonly result: DaVinciGuessResultView
  readonly viewer: DaVinciSeat | null
}

/**
 * 最近一次猜牌的完整结果：谁猜、猜的哪张、猜了什么、对错，
 * 以及猜错时被公开的代价牌。放在牌桌中央，保证双方行动之间看得清。
 */
export function DaVinciGuessResultBanner({ result, viewer }: DaVinciGuessResultBannerProps) {
  const headline = `${relativeLabel(result.seat, viewer)}猜${relativeLabel(
    result.targetSeat,
    viewer,
  )}的第 ${result.targetNumber} 张是「${result.guessLabel}」`

  return (
    <motion.div
      {...fadeInUp}
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col gap-1 rounded-xl border border-l-4 bg-card px-4 py-3',
        result.correct
          ? 'border-l-[var(--color-green)]'
          : 'border-l-[var(--color-danger)]',
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'shrink-0 rounded px-2 py-0.5 text-xs font-semibold',
            result.correct
              ? 'bg-[color-mix(in_srgb,var(--color-green)_16%,transparent)] text-[var(--color-green)]'
              : 'bg-[color-mix(in_srgb,var(--color-danger)_16%,transparent)] text-[var(--color-danger)]',
          )}
        >
          {result.correct ? '猜对' : '猜错'}
        </span>
        <p className="text-sm font-medium">{headline}</p>
      </div>
      <p className="text-xs text-muted-foreground">{detailText(result, viewer)}</p>
    </motion.div>
  )
}

function detailText(result: DaVinciGuessResultView, viewer: DaVinciSeat | null): string {
  if (result.correct) {
    if (viewer === null) {
      return '猜中了，这张牌已翻开。'
    }
    return result.seat === viewer
      ? '猜中了，这张牌已翻开。你可以继续猜，或结束回合。'
      : '猜中了，你的一张暗牌被看穿。'
  }

  const penalty = result.penaltyTileId !== null
  if (viewer === null) {
    return penalty
      ? `猜错了，${seatLabel(result.seat)}本回合抽到的牌被公开。`
      : '猜错了，回合结束。'
  }
  if (result.seat === viewer) {
    return penalty ? '猜错了，你本回合抽到的牌已被公开。' : '猜错了，回合结束。'
  }
  return penalty ? '猜错了，对手本回合抽到的牌已被公开。' : '猜错了，回合结束。'
}