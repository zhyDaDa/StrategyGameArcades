type CubicBezier = [number, number, number, number]

/**
 * 公共缓动曲线。
 * - travel：位置标识在既有锚点之间切换（当前玩家衬底、可落区域框、标签指示器）。
 * - emphasis：原地缩放脉冲（箭头、分数等），起手快、带过冲与回压。
 */
const TRAVEL_EASE = [0.86, 0, 0.07, 1] satisfies CubicBezier
const EMPHASIS_EASE = [0.16, 1.5, 0.3, 1] satisfies CubicBezier
/** 翻面：中段先加速，末尾缓慢落定，让牌面与牌背的朝向清晰可辨。 */
const FLIP_EASE = [0.45, 0, 0.15, 1] satisfies CubicBezier
/** 发牌：起手快、末段迅速收住，模拟纸牌滑到手中后被急停。 */
const DEAL_EASE = [0.1, 0.8, 0.2, 1] satisfies CubicBezier

/** 动效节奏与缓动统一从 token 获取，禁止散落各处魔法数字。 */
export const motionTokens = {
  duration: {
    instant: 0.08,
    quick: 0.16,
    normal: 0.24,
    deliberate: 0.42,
    ceremonial: 0.8,
  },
  ease: {
    out: [0.22, 1, 0.36, 1] satisfies CubicBezier,
    back: [0.34, 1.56, 0.64, 1] satisfies CubicBezier,
    travel: TRAVEL_EASE,
    emphasis: EMPHASIS_EASE,
  },
  /**
   * 成组语义过渡：优先整组复用，不要自己重新拼时长与曲线。
   * travel 用于任何「标识物在位置之间切换」，emphasis 用于原地脉冲强调。
   */
  transition: {
    travel: { duration: 0.36, ease: TRAVEL_EASE },
    emphasis: { duration: 0.48, ease: EMPHASIS_EASE },
    /** 卡牌翻面：一周 180°，用于正反两面在同一位置交换朝向。 */
    flip: { duration: 0.52, ease: FLIP_EASE },
    /** 发牌入场：从牌堆滑向手中，末段急停。 */
    deal: { duration: 0.46, ease: DEAL_EASE },
  },
  spring: {
    /** 卡片缩略图从缩略区里弹起：略低的阻尼让它在终点附近回弹一次。 */
    pop: {
      type: 'spring',
      stiffness: 210,
      damping: 15,
      mass: 0.9,
    } satisfies SpringTransition,
    /** 卡牌被选中后的抬起：阻尼高、回弹少，保持桌游的实体分量。 */
    lift: {
      type: 'spring',
      stiffness: 380,
      damping: 30,
      mass: 0.7,
    } satisfies SpringTransition,
  },
}

interface SpringTransition {
  readonly type: 'spring'
  readonly stiffness: number
  readonly damping: number
  readonly mass: number
}