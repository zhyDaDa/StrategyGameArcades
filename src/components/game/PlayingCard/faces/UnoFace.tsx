import {
  PLAYER_SEAT_META,
  type PlayerSeat,
} from '@/presentation/player-seats/player-seats'
import {
  UNO_WILD_SURFACE,
  type CardUnoFace,
  type UnoCardColor,
} from '../playing-card'

/** 四色直接取统一玩家视觉语言；万能牌用深墨底托住中间的色环。 */
const UNO_COLOR_FILL: Record<UnoCardColor, string> = {
  red: PLAYER_SEAT_META.red.color,
  yellow: PLAYER_SEAT_META.yellow.color,
  green: PLAYER_SEAT_META.green.color,
  blue: PLAYER_SEAT_META.blue.color,
  wild: UNO_WILD_SURFACE,
}

/** 纸弧上的字符用同族深色，保证小尺寸下也能读清。 */
const UNO_COLOR_INK_CLASS: Record<UnoCardColor, string> = {
  red: 'text-[#8f332b]',
  yellow: 'text-[#7c5e1c]',
  green: 'text-[#3f5a36]',
  blue: 'text-[#31526a]',
  wild: 'text-[#23251f]',
}

const WILD_QUADRANTS: readonly PlayerSeat[] = ['red', 'yellow', 'green', 'blue']

/** 万能牌的四色椭圆记号：中央与牌角共用同一套设计。 */
function WildEmblem({ className }: { readonly className: string }) {
  return (
    <div aria-hidden="true" className={`absolute overflow-hidden rounded-[50%] ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
        {WILD_QUADRANTS.map((seat, index) => (
          <rect
            key={seat}
            x={index % 2 === 0 ? 0 : 50}
            y={index < 2 ? 0 : 50}
            width="50"
            height="50"
            fill={PLAYER_SEAT_META[seat].color}
          />
        ))}
      </svg>
    </div>
  )
}

/**
 * UNO 牌面：满版色块 + 两张纸白弧面 + 中央斜向椭圆。
 * 数字与功能符号压在纸白区域上；万能牌把中央椭圆换成四色色环，
 * 牌角也使用同样的四色色环，避免用字母 W 表达「万能」。
 */
export function UnoFace({ face }: { readonly face: CardUnoFace }) {
  const ink = UNO_COLOR_INK_CLASS[face.color]
  const wild = face.color === 'wild'

  return (
    <div className="absolute inset-0">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 140"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <rect width="100" height="140" fill={UNO_COLOR_FILL[face.color]} />
        <path d="M0 0H52C39 15 17 32 0 42Z" fill="var(--card-uno-paper)" />
        <path d="M100 140H48C61 125 83 108 100 98Z" fill="var(--card-uno-paper)" />
        {wild ? null : (
          <ellipse
            cx="50"
            cy="70"
            rx="38"
            ry="20"
            transform="rotate(-42 50 70)"
            fill="var(--card-uno-paper)"
          />
        )}
      </svg>

      {wild ? (
        <WildEmblem className="top-1/2 left-1/2 h-[29%] w-[76%] -translate-x-1/2 -translate-y-1/2 rotate-[-42deg]" />
      ) : null}

      {face.wildMark === true ? (
        <>
          <WildEmblem className="top-[6%] left-[5%] h-[12cqw] w-[23cqw] rotate-[-42deg]" />
          <WildEmblem className="right-[5%] bottom-[6%] h-[12cqw] w-[23cqw] rotate-[138deg]" />
        </>
      ) : (
        <>
          <span
            className={`absolute top-[5%] left-[7%] text-[13cqw] leading-none font-black ${ink}`}
          >
            {face.value}
          </span>
          <span
            className={`absolute right-[7%] bottom-[5%] rotate-180 text-[13cqw] leading-none font-black ${ink}`}
          >
            {face.value}
          </span>
        </>
      )}
      {wild ? null : (
        <span
          className={`absolute inset-0 flex items-center justify-center text-[34cqw] leading-none font-black ${ink}`}
        >
          {face.value}
        </span>
      )}
    </div>
  )
}