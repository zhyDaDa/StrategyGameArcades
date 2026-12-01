import { motion } from 'motion/react'
import { motionTokens } from '@/presentation/motion/tokens'
import { cn } from '@/shared/utils/cn'
import { DAVINCI_COLORS, type DaVinciColor } from '../domain/types'
import { colorLabel } from './davinci-view-model'

export interface DaVinciPileBarProps {
  readonly pileCounts: Record<DaVinciColor, number>
  readonly canDraw: boolean
  readonly onDraw: (color: DaVinciColor) => void
}

/** 牌堆计数条：位于最上方，分别显示黑 / 白牌堆剩余数量；抽牌阶段两堆一起轻轻脉冲。 */
export function DaVinciPileBar({ pileCounts, canDraw, onDraw }: DaVinciPileBarProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      {DAVINCI_COLORS.map((color) => {
        const count = pileCounts[color]
        const enabled = canDraw && count > 0

        return (
          <motion.button
            key={color}
            type="button"
            disabled={!enabled}
            aria-label={`${colorLabel(color)}牌堆，剩余 ${count} 张`}
            onClick={() => onDraw(color)}
            initial={false}
            animate={enabled ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={
              enabled
                ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
                : { duration: motionTokens.duration.quick, ease: motionTokens.ease.out }
            }
            className={cn(
              'flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors',
              enabled
                ? 'cursor-pointer border-[var(--card-select)]/60 bg-[color-mix(in_srgb,var(--color-primary)_8%,var(--card))] hover:bg-[color-mix(in_srgb,var(--color-primary)_14%,var(--card))]'
                : 'border-border bg-card',
              count === 0 && 'opacity-45',
            )}
          >
            <Stack color={color} />
            <span className="flex flex-col">
              <span className="text-xs text-muted-foreground">{colorLabel(color)}牌堆</span>
              <span className="text-lg leading-none font-semibold tabular-nums">{count}</span>
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}

function Stack({ color }: { readonly color: DaVinciColor }) {
  return (
    <span aria-hidden="true" className="relative block h-10 w-7 shrink-0">
      <span className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-[5px] bg-[var(--card-back)] opacity-35" />
      <span className="absolute inset-0 translate-x-[1.5px] translate-y-[1.5px] rounded-[5px] bg-[var(--card-back)] opacity-60" />
      <span
        className={cn(
          'absolute inset-0 rounded-[5px] border',
          color === 'black'
            ? 'border-black/60 bg-[#23251f]'
            : 'border-black/20 bg-[#f3eee0]',
        )}
      />
    </span>
  )
}