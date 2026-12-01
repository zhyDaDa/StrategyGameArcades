import { GameModel } from '@/games/GameModel'

export { DaVinciCodeGame } from './domain/DaVinciCodeGame'
export * from './domain/types'
export {
  observeState,
  observedTile,
  selectHiddenTiles,
  selectResult,
} from './domain/selectors'
export {
  isDaVinciSeat,
  isGuessCorrect,
  legalInsertIndices,
  otherSeat,
  rankKey,
} from './domain/rules'

export const davinciCodeGameModel = new GameModel({
  id: 'davinci-code',
  name: '达芬奇密码',
  description: '黑白数字暗牌，凭顺序推断，猜穿对手全部暗牌。',
  path: '/config/davinci-code',
  presentation: 'cards',
})