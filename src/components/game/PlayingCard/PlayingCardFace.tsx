import { cn } from '@/shared/utils/cn'
import type { CardFace, CardFaceLayout } from './playing-card'
import { BlueprintFace } from './faces/BlueprintFace'
import { BrandFace } from './faces/BrandFace'
import { CornerFace } from './faces/CornerFace'
import { CreatureFace } from './faces/CreatureFace'
import { DaVinciFace } from './faces/DaVinciFace'
import { GemFace } from './faces/GemFace'
import { LandscapeFace } from './faces/LandscapeFace'
import { PosterFace } from './faces/PosterFace'
import { RuneFace } from './faces/RuneFace'
import { StampFace } from './faces/StampFace'
import { TarotFace } from './faces/TarotFace'
import { TicketFace } from './faces/TicketFace'
import { UnoFace } from './faces/UnoFace'

/** 使用纸面底色的布局；其余布局自带满版底色。 */
const PAPER_LAYOUTS: readonly CardFaceLayout[] = ['corner', 'poster']

/** 需要额外一层内衬细框的纸面布局。 */
const INNER_FRAME_LAYOUTS: readonly CardFaceLayout[] = ['corner']

const SHELL_EDGE: Partial<Record<CardFaceLayout, string>> = {
  brand: 'border-transparent',
  landscape: 'border-transparent',
  ticket: 'border-transparent',
  stamp: 'border-transparent',
  davinci: 'border-[color-mix(in_srgb,var(--text-primary)_30%,transparent)]',
  blueprint: 'border-[color-mix(in_srgb,#dfeaf5_30%,transparent)]',
  rune: 'border-[color-mix(in_srgb,#c9ab6d_45%,transparent)]',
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
  const paper = PAPER_LAYOUTS.includes(face.layout)
  const innerFrame = INNER_FRAME_LAYOUTS.includes(face.layout)
  const edge = paper
    ? 'border-[var(--card-face-edge)]'
    : (SHELL_EDGE[face.layout] ?? 'border-[var(--card-face-edge)]')

  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden rounded-[7%] border-[1.5px] text-[var(--text-primary)]',
        edge,
        paper && 'bg-[var(--card-face)]',
        className,
      )}
    >
      {innerFrame ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3.5%] rounded-[4%] border border-[color-mix(in_srgb,var(--card-face-edge)_55%,transparent)]"
        />
      ) : null}
      {renderFace(face)}
    </div>
  )
}

function renderFace(face: CardFace) {
  switch (face.layout) {
    case 'brand':
      return <BrandFace face={face} />
    case 'corner':
      return <CornerFace face={face} />
    case 'uno':
      return <UnoFace face={face} />
    case 'gem':
      return <GemFace face={face} />
    case 'tarot':
      return <TarotFace face={face} />
    case 'poster':
      return <PosterFace face={face} />
    case 'ticket':
      return <TicketFace face={face} />
    case 'creature':
      return <CreatureFace face={face} />
    case 'landscape':
      return <LandscapeFace face={face} />
    case 'blueprint':
      return <BlueprintFace face={face} />
    case 'rune':
      return <RuneFace face={face} />
    case 'stamp':
      return <StampFace face={face} />
    case 'davinci':
      return <DaVinciFace face={face} />
  }
}