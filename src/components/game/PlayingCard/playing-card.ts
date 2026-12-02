import type { ReactNode } from 'react'
import type { PlayerSeat } from '@/presentation/player-seats/player-seats'

export const CARD_FACE_LAYOUTS = [
  'brand',
  'corner',
  'uno',
  'gem',
  'tarot',
  'poster',
  'ticket',
  'creature',
  'landscape',
  'blueprint',
  'rune',
  'stamp',
  'davinci',
] as const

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

/** 产品标志牌：满版玩家色 + 中央极粗纸白符号，颜色与符号来自统一玩家视觉语言。 */
export interface CardBrandFace {
  readonly layout: 'brand'
  readonly seat: PlayerSeat
  readonly title?: string
}

/** UNO 牌面的四色 + 万能牌底色；四色直接复用统一玩家视觉语言。 */
export const UNO_CARD_COLORS = ['red', 'yellow', 'green', 'blue', 'wild'] as const

export type UnoCardColor = (typeof UNO_CARD_COLORS)[number]

/** 万能牌底色；牌面与牌背共用这一组墨色。 */
export const UNO_WILD_SURFACE = '#23251f'

/** UNO 式牌面：满版色块、左上 / 右下白色弧面，中央为斜向白椭圆。 */
export interface CardUnoFace {
  readonly layout: 'uno'
  readonly value: string
  readonly color: UnoCardColor
  /** 万能牌的牌角改用四色环记号，不再显示字母 W。 */
  readonly wildMark?: boolean
  readonly title?: string
}

/** 宝石材质：只决定切面配色，与站点主题无关。 */
export const CARD_GEM_PALETTES = ['sapphire', 'emerald', 'ruby', 'amber'] as const

export type CardGemPalette = (typeof CARD_GEM_PALETTES)[number]

/** 宝石切工：决定徽记的几何形状。 */
export const CARD_GEM_CUTS = ['brilliant', 'emerald', 'round', 'marquise'] as const

export type CardGemCut = (typeof CARD_GEM_CUTS)[number]

/** 宝石牌面：整面染色、中央宝石徽记、左上分数。 */
export interface CardGemFace {
  readonly layout: 'gem'
  readonly title: string
  readonly score?: string
  readonly tone?: CardTone
  readonly emblem?: ReactNode
  readonly palette?: CardGemPalette
  readonly cut?: CardGemCut
}

/** 塔罗式牌面：罗马数字、拱窗、底部牌名；拱窗图案由调用方提供，组件不自绘象征图形。 */
export interface CardTarotFace {
  readonly layout: 'tarot'
  readonly numeral: string
  readonly title: string
  readonly keyword?: string
  readonly art?: ReactNode
  readonly tone?: CardTone
}

/** 编辑海报式牌面：低透明度白衬底托住超大标题，巨型字符压在画面底部。 */
export interface CardPosterFace {
  readonly layout: 'poster'
  readonly glyph: string
  readonly title: string
  readonly index?: string
  readonly caption?: string
  readonly tone?: CardTone
}

/** 票据式牌面：票根、虚线路签、座号与条码。 */
export interface CardTicketFace {
  readonly layout: 'ticket'
  readonly title: string
  readonly route: string
  readonly code: string
  readonly date?: string
  readonly seat?: string
  readonly gate?: string
  readonly tone?: CardTone
}

/** 生物式牌面：斜置名牌、画窗、攻防数值；画窗图案由调用方提供。 */
export interface CardCreatureFace {
  readonly layout: 'creature'
  readonly title: string
  readonly subtitle?: string
  readonly attack: string
  readonly defense: string
  readonly art?: ReactNode
  readonly tone?: CardTone
}

/** 地点牌面的天光时段。 */
export const CARD_LANDSCAPES = ['dawn', 'noon', 'dusk', 'night'] as const

export type CardLandscapeScene = (typeof CARD_LANDSCAPES)[number]

/** 地点式牌面：整面风景、地平线、底部说明带。 */
export interface CardLandscapeFace {
  readonly layout: 'landscape'
  readonly title: string
  readonly subtitle?: string
  readonly scene?: CardLandscapeScene
  readonly tone?: CardTone
}

/** 蓝图牌面的技术图。 */
export const CARD_BLUEPRINT_DIAGRAMS = ['engine', 'bridge', 'satellite', 'tower'] as const

export type CardBlueprintDiagram = (typeof CARD_BLUEPRINT_DIAGRAMS)[number]

/** 蓝图式牌面：制图网格、技术线稿、图号与规格。 */
export interface CardBlueprintFace {
  readonly layout: 'blueprint'
  readonly title: string
  readonly code: string
  readonly spec?: string
  readonly diagram?: CardBlueprintDiagram
}

/** 符文牌面的字符形状。 */
export const CARD_RUNES = ['fehu', 'raidho', 'algiz', 'othala'] as const

export type CardRune = (typeof CARD_RUNES)[number]

/** 符文式牌面：石刻底、金线符文、底部三比一分割的说明区。 */
export interface CardRuneFace {
  readonly layout: 'rune'
  readonly title: string
  readonly keyword: string
  readonly rune?: CardRune
}

/** 邮票牌面的中央图案。 */
export const CARD_STAMP_EMBLEMS = ['ship', 'bird', 'crown', 'flower'] as const

export type CardStampEmblem = (typeof CARD_STAMP_EMBLEMS)[number]

/** 邮票式牌面：齿孔边缘、面值、肖像椭圆与邮戳波纹。 */
export interface CardStampFace {
  readonly layout: 'stamp'
  readonly title: string
  readonly value: string
  readonly country: string
  readonly emblem?: CardStampEmblem
  readonly tone?: CardTone
}

/** 达芬奇密码式数字牌：黑 / 白实体牌面，中央大数字；鬼牌用一根横线表示。 */
export const DAVINCI_TILE_COLORS = ['black', 'white'] as const

export type DaVinciTileColor = (typeof DAVINCI_TILE_COLORS)[number]

export interface CardDaVinciFace {
  readonly layout: 'davinci'
  readonly color: DaVinciTileColor
  readonly rank: number | null
  readonly title?: string
}

/** 黑 / 白实体牌的底色与墨色；牌面与牌背沿用同一套，保证背面公开的颜色与正面一致。 */
export const DAVINCI_TILE_SURFACE: Record<DaVinciTileColor, string> = {
  black: 'bg-[#23251f] text-[#f3eee0]',
  white: 'bg-[#f3eee0] text-[#23251f]',
}

/** 牌面 / 牌背共用的内衬细框颜色。 */
export const DAVINCI_TILE_RING: Record<DaVinciTileColor, string> = {
  black: 'border-[color-mix(in_srgb,#f3eee0_26%,transparent)]',
  white: 'border-[color-mix(in_srgb,#23251f_22%,transparent)]',
}

export type CardFace =
  | CardBrandFace
  | CardCornerFace
  | CardUnoFace
  | CardGemFace
  | CardTarotFace
  | CardPosterFace
  | CardTicketFace
  | CardCreatureFace
  | CardLandscapeFace
  | CardBlueprintFace
  | CardRuneFace
  | CardStampFace
  | CardDaVinciFace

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
    return face.title ?? `UNO · ${face.color} ${face.value}`
  }

  if (face.layout === 'brand') {
    return face.title ?? '产品标志牌'
  }

  if (face.layout === 'davinci') {
    return face.title ?? (face.rank === null ? `${face.color} 鬼牌` : `${face.color} ${face.rank}`)
  }

  return face.title
}