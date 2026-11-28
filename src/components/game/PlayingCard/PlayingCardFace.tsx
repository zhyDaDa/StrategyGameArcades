import { cn } from '@/shared/utils/cn'
import {
  CARD_CORNERS,
  CARD_TONE_SOFT,
  CARD_TONE_SURFACE,
  CARD_TONE_TEXT,
  type CardCorner,
  type CardCornerFace,
  type CardFace,
  type CardRichFace,
  type CardTone,
} from './playing-card'

const CORNER_POSITION: Record<CardCorner, string> = {
  topLeft: 'left-[7%] top-[5%]',
  topRight: 'right-[7%] top-[5%]',
  bottomLeft: 'bottom-[5%] left-[7%]',
  bottomRight: 'right-[7%] bottom-[5%]',
}

export interface PlayingCardFaceProps {
  readonly face: CardFace
  readonly className?: string
}

/**
 * 单张牌面。只负责按 `CardFace` 排版，不感知游戏规则；
 * 字号使用容器查询单位，牌放大后所有信息会随之等比放大。
 */
export function PlayingCardFace({ face, className }: PlayingCardFaceProps) {
  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden rounded-[7%] border border-[var(--card-face-edge)] bg-[var(--card-face)] text-[var(--text-primary)]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(150deg,color-mix(in_srgb,white_18%,transparent),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3.5%] rounded-[4%] border border-[color-mix(in_srgb,var(--card-face-edge)_55%,transparent)]"
      />
      {face.layout === 'corner' ? <CornerContent face={face} /> : <RichContent face={face} />}
    </div>
  )
}

function CornerContent({ face }: { readonly face: CardCornerFace }) {
  return (
    <>
      {CARD_CORNERS.map((corner) => {
        const mark = face.corners[corner]

        if (mark === undefined) {
          return null
        }

        return (
          <span
            key={corner}
            className={cn(
              'absolute text-[13cqw] leading-none font-semibold tracking-tight',
              CORNER_POSITION[corner],
              CARD_TONE_TEXT[mark.tone ?? face.tone ?? 'ink'],
              mark.flipped === true && 'rotate-180',
            )}
          >
            {mark.label}
          </span>
        )
      })}

      {face.center === undefined ? null : (
        <span
          className={cn(
            'absolute inset-[18%] flex items-center justify-center text-[42cqw] leading-none font-semibold',
            CARD_TONE_TEXT[face.tone ?? 'ink'],
          )}
        >
          {face.center}
        </span>
      )}
    </>
  )
}

function RichContent({ face }: { readonly face: CardRichFace }) {
  const tone: CardTone = face.tone ?? 'ink'
  const artTone: CardTone = face.artTone ?? tone

  return (
    <div className="absolute inset-0 flex flex-col p-[7%]">
      <div className="flex items-start justify-between gap-[4%]">
        {face.score === undefined ? null : (
          <span
            className={cn(
              'flex size-[18cqw] items-center justify-center rounded-full text-[9cqw] leading-none font-semibold text-[var(--text-inverse)] ring-1 ring-black/10',
              CARD_TONE_SURFACE[tone],
            )}
          >
            {face.score}
          </span>
        )}
        <span
          aria-hidden="true"
          className={cn(
            'ml-auto size-[13cqw] rounded-full ring-1 ring-black/10',
            CARD_TONE_SURFACE[tone],
          )}
        />
      </div>

      <p className="mt-[4%] text-center text-[9cqw] leading-tight font-semibold tracking-[0.14em] uppercase">
        {face.title}
      </p>

      <div
        className={cn(
          'relative mt-[4%] flex flex-1 items-center justify-center overflow-hidden rounded-[5%] border border-[var(--card-face-edge)]',
          CARD_TONE_SOFT[artTone],
        )}
      >
        {face.art ?? (
          <span
            aria-hidden="true"
            className={cn('text-[36cqw] leading-none', CARD_TONE_TEXT[artTone])}
          >
            ◆
          </span>
        )}
      </div>

      <div className="mt-[4%] flex items-end justify-between gap-[3%]">
        <span className="text-[7cqw] leading-tight text-[var(--text-secondary)]">
          {face.subtitle ?? ''}
        </span>
        <div className="flex gap-[2%]">
          {face.cost?.map((entry) => (
            <span
              key={`${entry.tone}-${entry.label}`}
              className={cn(
                'flex size-[15cqw] items-center justify-center rounded-full text-[7cqw] leading-none font-semibold text-[var(--text-inverse)] ring-1 ring-black/10',
                CARD_TONE_SURFACE[entry.tone],
              )}
            >
              {entry.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}