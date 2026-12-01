/**
 * 首页缩略图的展示方式：
 * - board：棋盘类，沿用「棋盘从下方弹起」的亮相。
 * - cards：卡牌类，两张牌静置，悬停后四张牌以不同角度与距离散开。
 */
export const GAME_PRESENTATIONS = ['board', 'cards'] as const

export type GamePresentation = (typeof GAME_PRESENTATIONS)[number]

/** 首页标题行末尾的类型标签。 */
export const GAME_PRESENTATION_TAGS: Record<GamePresentation, string> = {
  board: 'BOARD',
  cards: 'CARD',
}

/**
 * 游戏在「目录 / 注册表」中的通用模型。
 * 每款游戏在自己的 index.ts 里创建一个实例，由 `games/registry.ts` 统一登记；
 * 首页等入口只消费这里的数据，不直接读各游戏内部文件。
 */
export interface GameRaw<Id extends string = string> {
  readonly id: Id
  readonly name: string
  readonly description: string
  /** 进入该游戏的入口路径（配置页），例如 `/config/gomoku`。 */
  readonly path: string
  /** 缩略图展示方式；缺省视为棋盘类。 */
  readonly presentation?: GamePresentation
}

/** GameModel 提供给卡片组件的纯文本展示数据。 */
export interface GameCardData {
  readonly name: string
  readonly description: string
  readonly tag: string
}

export class GameModel<Id extends string = string> {
  readonly id: Id
  readonly name: string
  readonly description: string
  readonly path: string
  readonly presentation: GamePresentation

  constructor(raw: GameRaw<Id>) {
    this.id = raw.id
    this.name = raw.name
    this.description = raw.description
    this.path = raw.path
    this.presentation = raw.presentation ?? 'board'
  }

  static fromRaw<Id extends string>(raw: GameRaw<Id>): GameModel<Id> {
    return new GameModel(raw)
  }

  toCardData(): GameCardData {
    return {
      name: this.name,
      description: this.description,
      tag: GAME_PRESENTATION_TAGS[this.presentation],
    }
  }
}