import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import {
  CARD_INSPECT_DELAY_LABELS,
  CARD_INSPECT_DELAYS,
  CARD_INSPECT_MODES,
  cardInspectPreferences,
  useCardInspectPreference,
  type CardInspectMode,
} from '@/presentation/card-inspect'
import { motionTokens } from '@/presentation/motion/tokens'
import { SettingsSectionHeader } from './SettingsSectionHeader'

const MODE_LABELS: Record<CardInspectMode, string> = {
  auto: '自动（默认）',
  'double-click': '不自动（双击放大）',
}

/** 卡牌放大偏好：自动悬停放大 vs 关闭后双击放大。 */
export function CardHoverSetting() {
  const preference = useCardInspectPreference()
  const auto = preference.mode === 'auto'

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <SettingsSectionHeader
        title="卡牌放大"
        description="鼠标悬浮卡牌时是否自动放大；不自动时，双击放大。"
      />

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          {CARD_INSPECT_MODES.map((mode) => (
            <Button
              key={mode}
              variant={preference.mode === mode ? 'default' : 'outline'}
              aria-pressed={preference.mode === mode}
              onClick={() => cardInspectPreferences.setMode(mode)}
            >
              {MODE_LABELS[mode]}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {auto ? (
            '鼠标在卡牌上停留一会儿后放大，移开即收起。'
          ) : (
            <>
              关闭自动放大后，鼠标悬浮不再放大；改为在卡牌上
              <strong className="mx-0.5 font-semibold text-foreground">双击</strong>
              放大。
            </>
          )}
        </p>
      </div>

      {/*
        高度是 Motion 的 positional key，reduced-motion 会把展开直接跳到终值，
        等于把新增选项的出现演出藏掉。这里只对这块设置演出忽略系统偏好。
      */}
      <MotionConfig reducedMotion="never">
        <AnimatePresence initial={false}>
          {auto ? (
            <motion.div
              key="hover-delay"
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={motionTokens.transition.travel}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-2 border-t pt-4">
                <span className="text-sm font-medium">悬浮延时</span>
                <div className="flex flex-wrap gap-2">
                  {CARD_INSPECT_DELAYS.map((delay) => (
                    <Button
                      key={delay}
                      size="sm"
                      variant={preference.hoverDelayMs === delay ? 'default' : 'outline'}
                      aria-pressed={preference.hoverDelayMs === delay}
                      onClick={() => cardInspectPreferences.setHoverDelay(delay)}
                    >
                      {CARD_INSPECT_DELAY_LABELS[delay]} · {delay} 毫秒
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  鼠标停留满这段时间后才弹出放大预览；默认 520 毫秒。
                </p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </MotionConfig>
    </section>
  )
}