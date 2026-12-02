import { motion } from 'motion/react'
import { motionTokens } from '@/presentation/motion/tokens'

export interface TurnHighlightProps {
  /**
   * 同一局内所有玩家面板共用一个 layoutId。
   * 同一时刻只让当前回合的面板渲染，切换时矩形会从旧玩家平滑移动到新玩家。
   */
  readonly layoutId: string
}

/**
 * 当前回合的红色矩形衬底：跨面板共享 layoutId，回合切换时移动，
 * 落位时再扩散一圈红色描边，作为「轮到谁」的强视觉反馈。
 */
export function TurnHighlight({ layoutId }: TurnHighlightProps) {
  return (
    <motion.div
      layoutId={layoutId}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 rounded-xl border-2 border-[#b0453b] bg-[#b0453b]/5 shadow-[0_0_0_3px_rgba(176,69,59,0.16)]"
      transition={motionTokens.transition.travel}
    >
      <motion.span
        className="absolute inset-0 rounded-xl border-2 border-[#b0453b]"
        initial={{ opacity: 0.85, scale: 1 }}
        animate={{ opacity: 0, scale: 1.04 }}
        transition={{
          duration: motionTokens.duration.deliberate,
          ease: motionTokens.ease.out,
        }}
      />
    </motion.div>
  )
}