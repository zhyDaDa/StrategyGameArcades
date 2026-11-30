import type { ReactNode } from 'react'

export const CARD_FACE_LAYOUTS = ['corner', 'rich', 'uno', 'gem'] as const

export type CardFaceLayout = (typeof CARD_FACE_LAYOUTS)[number]

/** 牌背等级：0 为普通牌背，1–3 用同心圆环数量表示成长牌等级。 */
export const CARD_BACK_LEVELS = [0, 1, 2, 3] as const

export type CardBackLevel = (typeof CARD_BACK_LEVELS)[number]

/** 卡牌统一宽高比（宽 / 高 = 5 / 7），放大预览按它计算高度。 */
export const CARD_ASPECT_RATIO = 5 / 7

/** 卡牌强调色只取全站四色与墨色，避免各游戏另行发明配色。 */
export const CARD_TONES = ['ink', 'primary', 'secondary', 'blue', 'green'] as const

export type CardTone = (typeof CARD_TONES)[number]

export const CARD_SIZES = ['sm', 'md', 'lg', 'xl'] as const

export type CardSize = (typeof CARD_SIZES)[number]

export const CARD_CORNERS = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const

export type CardCorner = (typeof CARD_CORNERS)[number]

export interface CardCornerMark {
  readonly label: string
  readonly tone?: CardTone
  /** 传统扑克牌的对角信息是镜像的，需要 180° 旋转。 */
  readonly flipped?: boolean
}

export type CardCorners = Partial<Record<CardCorner, CardCornerMark>>

/** 角标式牌面：扑克、UNO 这类只用少量符号表达信息的牌。 */
export interface CardCornerFace {
  readonly layout: 'corner'
  readonly corners: CardCorners
  readonly center?: string
  readonly title?: string
  readonly tone?: CardTone
}

export interface CardCostEntry {
  readonly label: string
  readonly tone: CardTone
}

/** 信息式牌面：左上分数、顶部色标、中央图案、右下费用的桌游卡。 */
export interface CardRichFace {
  readonly layout: 'rich'
  readonly title: string
  readonly subtitle?: string
  readonly score?: string
  readonly tone?: CardTone
  readonly art?: ReactNode
  readonly artTone?: CardTone
  readonly cost?: readonly CardCostEntry[]
}

/** UNO 式牌面：满版色块、左上 / 右下白色弧面、中央纺锤。 */
export interface CardUnoFace {
  readonly layout: 'uno'
  readonly value: string
  readonly tone?: CardTone
  readonly title?: string
}

/** 宝石牌面：整面染色、中央宝石徽记、左上分数。 */
export interface CardGemFace {
  readonly layout: 'gem'
  readonly title: string
  readonly score?: string
  readonly tone?: CardTone
  readonly emblem?: ReactNode
}

export type CardFace = CardCornerFace | CardRichFace | CardUnoFace | CardGemFace

export const CARD_SIZE_CLASS: Record<CardSize, string> = {
  sm: 'w-[4.5rem]',
  md: 'w-28',
  lg: 'w-36',
  xl: 'w-52',
}

export const CARD_TONE_TEXT: Record<CardTone, string> = {
  ink: 'text-[var(--text-primary)]',
  primary: 'text-[var(--color-primary)]',
  secondary: 'text-[var(--color-secondary)]',
  blue: 'text-[var(--color-blue)]',
  green: 'text-[var(--color-green)]',
}

export const CARD_TONE_SURFACE: Record<CardTone, string> = {
  ink: 'bg-[var(--text-primary)]',
  primary: 'bg-[var(--color-primary)]',
  secondary: 'bg-[var(--color-secondary)]',
  blue: 'bg-[var(--color-blue)]',
  green: 'bg-[var(--color-green)]',
}

export const CARD_TONE_SOFT: Record<CardTone, string> = {
  ink: 'bg-[color-mix(in_srgb,var(--text-primary)_10%,var(--card-face))]',
  primary: 'bg-[color-mix(in_srgb,var(--color-primary)_14%,var(--card-face))]',
  secondary: 'bg-[color-mix(in_srgb,var(--color-secondary)_16%,var(--card-face))]',
  blue: 'bg-[color-mix(in_srgb,var(--color-blue)_14%,var(--card-face))]',
  green: 'bg-[color-mix(in_srgb,var(--color-green)_14%,var(--card-face))]',
}

/** 整面染色：宝石这类特殊牌用更高比例的色调铺满整张牌面。 */
export const CARD_TONE_WASH: Record<CardTone, string> = {
  ink: 'bg-[color-mix(in_srgb,var(--text-primary)_20%,var(--card-face))]',
  primary: 'bg-[color-mix(in_srgb,var(--color-primary)_42%,var(--card-face))]',
  secondary: 'bg-[color-mix(in_srgb,var(--color-secondary)_40%,var(--card-face))]',
  blue: 'bg-[color-mix(in_srgb,var(--color-blue)_46%,var(--card-face))]',
  green: 'bg-[color-mix(in_srgb,var(--color-green)_40%,var(--card-face))]',
}

export function cardFaceTitle(face: CardFace): string {
  if (face.layout === 'corner') {
    return face.title ?? face.center ?? '卡牌'
  }

  if (face.layout === 'uno') {
    return face.title ?? `UNO · ${face.value}`
  }

  return face.title
}