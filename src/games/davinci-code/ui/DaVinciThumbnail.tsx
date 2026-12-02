import { MotionConfig, motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { PlayingCardFace } from '@/components/game/PlayingCard'
import { motionTokens } from '@/presentation/motion/tokens'

interface ThumbCard {
  readonly color: 'black' | 'white'
  readonly rank: number | null
  readonly title: string
}

/** 白 2、黑 9 / 黑 11、白鬼牌（横线）：四张牌直接说明数值顺序与鬼牌。 */
const CARDS: readonly ThumbCard[] = [
  { color: 'white', rank: 2, title: '白 2' },
  { color: 'black', rank: 9, title: '黑 9' },
  { color: 'black', rank: 11, title: '黑 11' },
  { color: 'white', rank: null, title: '白鬼牌' },
]

type CardPose = {
  readonly x: string
  readonly y: string
  readonly rotate: number
  readonly scale: number
  readonly opacity: number
}

/** 静置只露出两张；另外两张压在后面淡出。 */
const REST: readonly CardPose[] = [
  { x: '-24%', y: '3%', rotate: -7, scale: 1, opacity: 1 },
  { x: '20%', y: '-2%', rotate: 6, scale: 1, opacity: 1 },
  { x: '0%', y: '0%', rotate: 0, scale: 0.86, opacity: 0 },
  { x: '0%', y: '0%', rotate: 0, scale: 0.86, opacity: 0 },
]

/** 未滚入视口：可见的两张牌压在卡片下沿之外，滚入后从底部弹起。 */
const HIDDEN: readonly CardPose[] = [
  { x: '-24%', y: '95%', rotate: -7, scale: 1, opacity: 0 },
  { x: '20%', y: '95%', rotate: 6, scale: 1, opacity: 0 },
  { x: '0%', y: '0%', rotate: 0, scale: 0.86, opacity: 0 },
  { x: '0%', y: '0%', rotate: 0, scale: 0.86, opacity: 0 },
]

/** 悬停时四张牌以不同角度、不同距离散开，像一手牌被摊开。 */
const FAN: readonly CardPose[] = [
  { x: '-118%', y: '7%', rotate: -17, scale: 1, opacity: 1 },
  { x: '-40%', y: '-5%', rotate: -5, scale: 1, opacity: 1 },
  { x: '40%', y: '-5%', rotate: 5, scale: 1, opacity: 1 },
  { x: '118%', y: '7%', rotate: 17, scale: 1, opacity: 1 },
]

export interface DaVinciThumbnailProps {
  readonly hovered: boolean
}

/**
 * 卡牌类封面：静置时是一叠牌，滚入视口时两张可见牌从底部弹起，悬停后散开。
 * 这是卡牌游戏在首页的识别动效，reduced-motion 下也保留，
 * 与棋盘类「棋盘弹起」的亮相区分开。
 */
export function DaVinciThumbnail({ hovered }: DaVinciThumbnailProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const inView = useInView(frameRef, { once: false, amount: 0.6 })

  return (
    <MotionConfig reducedMotion="never">
      <div
        ref={frameRef}
        className="relative flex size-full items-center justify-center"
      >
        {CARDS.map((card, index) => (
          <motion.div
            key={`${card.color}-${card.rank ?? 'joker'}`}
            className="@container absolute inset-0 m-auto aspect-5/7 w-[23%] rounded-[7%] shadow-xl"
            initial={HIDDEN[index]}
            animate={
              !inView ? HIDDEN[index] : hovered ? FAN[index] : REST[index]
            }
            transition={{
              ...motionTokens.spring.pop,
              delay: inView
                ? hovered
                  ? index * 0.035
                  : (CARDS.length - index) * 0.02
                : 0,
              opacity: {
                duration: motionTokens.duration.normal,
                ease: motionTokens.ease.out,
              },
            }}
          >
            <PlayingCardFace
              face={{
                layout: 'davinci',
                color: card.color,
                rank: card.rank,
                title: card.title,
              }}
            />
          </motion.div>
        ))}
      </div>
    </MotionConfig>
  )
}