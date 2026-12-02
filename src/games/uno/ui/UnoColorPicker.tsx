import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { motionTokens } from '@/presentation/motion/tokens'
import { PLAYER_SEAT_META } from '@/presentation/player-seats/player-seats'
import { UNO_COLORS, type UnoColor } from '../domain/types'
import { UNO_COLOR_LABEL } from './uno-view-model'

export interface UnoColorPickerProps {
  readonly cardLabel: string
  readonly onPick: (color: UnoColor) => void
  readonly onCancel: () => void
}

/** 万能牌落色：四色按钮直接复用玩家视觉语言里的色值。 */
export function UnoColorPicker({ cardLabel, onPick, onCancel }: UnoColorPickerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={motionTokens.spring.pop}
      className="rounded-xl border bg-card p-4 shadow-sm"
    >
      <p className="text-sm font-medium">打出「{cardLabel}」，选择下一种颜色</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {UNO_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onPick(color)}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <svg aria-hidden="true" viewBox="0 0 10 10" className="size-4">
              <circle cx="5" cy="5" r="5" fill={PLAYER_SEAT_META[color].color} />
            </svg>
            {UNO_COLOR_LABEL[color]}
          </button>
        ))}
        <Button variant="ghost" onClick={onCancel}>
          取消
        </Button>
      </div>
    </motion.div>
  )
}