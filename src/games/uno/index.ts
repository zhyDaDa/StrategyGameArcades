import { GameModel } from '@/games/GameModel'

export { UnoGame } from './domain/UnoGame'
export * from './domain/types'
export {
  observeState,
  selectResult,
} from './domain/selectors'
export {
  buildUnoDeck,
  isCardPlayable,
  isUnoSeat,
  selectTopCard,
} from './domain/rules'

export const unoGameModel = new GameModel({
  id: 'uno',
  name: 'UNO',
  description: '2–6 人四色数字与功能牌，同色或同面接龙；先出完手牌者获胜。',
  path: '/config/uno',
  presentation: 'cards',
})