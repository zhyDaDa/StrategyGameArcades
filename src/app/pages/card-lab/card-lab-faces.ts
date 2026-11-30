import type { CardFace, CardTone } from '@/components/game/PlayingCard'

export const POKER_SAMPLE: CardFace = {
  layout: 'corner',
  corners: {
    topLeft: { label: 'A', tone: 'ink' },
    bottomRight: { label: 'A', tone: 'ink', flipped: true },
  },
  center: '♠',
  title: '黑桃 A',
  tone: 'ink',
}

export const HEART_SAMPLE: CardFace = {
  layout: 'corner',
  corners: {
    topLeft: { label: 'K', tone: 'primary' },
    bottomRight: { label: 'K', tone: 'primary', flipped: true },
  },
  center: '♥',
  title: '红桃 K',
  tone: 'primary',
}

export const UNO_RED_7: CardFace = {
  layout: 'uno',
  value: '7',
  tone: 'primary',
  title: 'UNO · 红色 7',
}

export const UNO_BLUE_5: CardFace = {
  layout: 'uno',
  value: '5',
  tone: 'blue',
  title: 'UNO · 蓝色 5',
}

export const GEM_SAPPHIRE: CardFace = {
  layout: 'gem',
  title: '蓝宝石',
  score: '3',
  tone: 'blue',
}

function suitFace(rank: string, suit: string, tone: CardTone): CardFace {
  return {
    layout: 'corner',
    corners: {
      topLeft: { label: rank, tone },
      bottomRight: { label: rank, tone, flipped: true },
    },
    center: suit,
    title: `${suit} ${rank}`,
    tone,
  }
}

export const DEAL_HAND: readonly CardFace[] = [
  suitFace('A', '♠', 'ink'),
  suitFace('K', '♥', 'primary'),
  suitFace('Q', '♣', 'ink'),
  suitFace('J', '♦', 'primary'),
  suitFace('7', '♣', 'ink'),
]