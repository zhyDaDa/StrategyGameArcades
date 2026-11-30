import { cn } from '@/shared/utils/cn'
import {
  CARD_CORNERS,
  CARD_TONE_SOFT,
  CARD_TONE_SURFACE,
  CARD_TONE_TEXT,
  CARD_TONE_WASH,
  type CardCorner,
  type CardCornerFace,
  type CardFace,
  type CardGemFace,
  type CardRichFace,
  type CardTone,
  type CardUnoFace,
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
 * 普通牌保留内衬线；UNO、宝石这类满版特殊牌不画内衬线。
 */
export function PlayingCardFace({ face, className }: PlayingCardFaceProps) {
  const framed = face.layout === 'corner' || face.layout === 'rich'

  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden rounded-[7%] border-[1.5px] border-[var(--card-face-edge)] text-[var(--text-primary)]',
        framed && 'bg-[var(--card-face)]',
        className,
      )}
    >
      {framed ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3.5%] rounded-[4%] border border-[color-mix(in_srgb,var(--card-face-edge)_55%,transparent)]"
        />
      ) : null}
      {face.layout === 'corner' ? <CornerContent face={face} /> : null}
      {face.layout === 'rich' ? <RichContent face={face} /> : null}
      {face.layout === 'uno' ? <UnoContent face={face} /> : null}
      {face.layout === 'gem' ? <GemContent face={face} /> : null}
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

function UnoContent({ face }: { readonly face: CardUnoFace }) {
  const tone = face.tone ?? 'primary'

  return (
    <div className={cn('absolute inset-0', CARD_TONE_SURFACE[tone])}>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 140"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <path d="M0 0H52C39 15 17 32 0 42Z" fill="var(--card-uno-paper)" />
        <path d="M100 140H48C61 125 83 108 100 98Z" fill="var(--card-uno-paper)" />
        <path
          d="M12 70C28 30 72 30 88 70C72 110 28 110 12 70Z"
          fill="var(--card-uno-paper)"
        />
      </svg>

      <span
        className={cn(
          'absolute top-[5%] left-[7%] text-[13cqw] leading-none font-black',
          CARD_TONE_TEXT[tone],
        )}
      >
        {face.value}
      </span>
      <span
        className={cn(
          'absolute right-[7%] bottom-[5%] rotate-180 text-[13cqw] leading-none font-black',
          CARD_TONE_TEXT[tone],
        )}
      >
        {face.value}
      </span>
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center text-[34cqw] leading-none font-black',
          CARD_TONE_TEXT[tone],
        )}
      >
        {face.value}
      </span>
    </div>
  )
}

function GemContent({ face }: { readonly face: CardGemFace }) {
  const tone = face.tone ?? 'blue'

  return (
    <div className={cn('absolute inset-0', CARD_TONE_WASH[tone])}>
      {face.score === undefined ? null : (
        <span className="absolute top-[4%] left-[7%] text-[17cqw] leading-none font-black text-white [text-shadow:0_0.2cqw_0.7cqw_color-mix(in_srgb,var(--card-gem-deep)_60%,transparent)]">
          {face.score}
        </span>
      )}
      <div className="absolute inset-0 flex items-center justify-center">
        {face.emblem ?? <SapphireEmblem />}
      </div>
    </div>
  )
}

function SapphireEmblem({ className }: { readonly className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className={cn('aspect-square w-[56%]', className)}
    >
      <polygon points="50,4 80,24 94,52 66,96 34,96 6,52 20,24" fill="var(--card-gem-mid)" />
      <polygon points="50,4 20,24 50,36 80,24" fill="var(--card-gem-light)" />
      <polygon points="20,24 6,52 34,64 50,36" fill="var(--card-gem-mid)" />
      <polygon points="80,24 94,52 66,64 50,36" fill="var(--card-gem-light)" />
      <polygon points="50,36 34,64 66,64" fill="var(--card-gem-pale)" />
      <polygon points="6,52 34,96 34,64" fill="var(--card-gem-deep)" />
      <polygon points="94,52 66,96 66,64" fill="var(--card-gem-mid)" />
      <polygon points="34,64 66,64 66,96 34,96" fill="var(--card-gem-deep)" />
      <polygon points="50,10 35,24 50,31 65,24" fill="var(--card-gem-pale)" opacity="0.6" />
    </svg>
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