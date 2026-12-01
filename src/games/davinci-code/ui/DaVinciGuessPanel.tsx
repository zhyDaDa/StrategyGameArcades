import { Button } from '@/components/ui/button'
import { cn } from '@/shared/utils/cn'
import { RANKS } from '../domain/rules'
import type { DaVinciColor, DaVinciGuess } from '../domain/types'
import { colorLabel } from './davinci-view-model'

export interface DaVinciGuessPanelProps {
  readonly color: DaVinciColor
  readonly targetIndex: number
  readonly onGuess: (guess: DaVinciGuess) => void
  readonly onCancel: () => void
}

/**
 * 猜测面板：位于两排牌之间。颜色已由牌背公开，所以只列该颜色的 0–11，
 * 外加一枚鬼牌按钮。面板只说“猜这张牌是什么”，对错由规则与 Session 决定。
 */
export function DaVinciGuessPanel({
  color,
  targetIndex,
  onGuess,
  onCancel,
}: DaVinciGuessPanelProps) {
  return (
    <div className="rounded-xl border border-[var(--card-select)]/50 bg-[color-mix(in_srgb,var(--color-primary)_6%,var(--card))] p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">
          猜对方第 <span className="tabular-nums">{targetIndex + 1}</span> 张 ·{' '}
          <span
            className={cn(
              'inline-flex items-center rounded px-1.5 py-0.5 text-xs font-semibold',
              color === 'black'
                ? 'bg-[#23251f] text-[#f3eee0]'
                : 'bg-[#f3eee0] text-[#23251f]',
            )}
          >
            {colorLabel(color)}牌
          </span>
        </p>
        <Button variant="ghost" size="xs" onClick={onCancel}>
          取消
        </Button>
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {RANKS.map((rank) => (
          <button
            key={rank}
            type="button"
            onClick={() => onGuess({ kind: 'number', color, rank })}
            className="flex h-7 w-7 items-center justify-center rounded-md border text-xs tabular-nums hover:border-[var(--card-select)] hover:bg-muted"
          >
            {rank}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onGuess({ kind: 'joker' })}
          className="flex h-7 items-center gap-2 rounded-md border px-2 text-xs hover:border-[var(--card-select)] hover:bg-muted"
        >
          <span aria-hidden="true" className="h-[3px] w-5 rounded-full bg-current" />
          鬼牌
        </button>
      </div>
    </div>
  )
}