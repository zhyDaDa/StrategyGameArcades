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

export const UNO_SAMPLE: CardFace = {
  layout: 'corner',
  corners: {
    topRight: { label: '7', tone: 'primary' },
    bottomLeft: { label: '7', tone: 'primary' },
  },
  center: '7',
  title: 'UNO · 红色 7',
  tone: 'primary',
}

export const GEM_SAMPLE: CardFace = {
  layout: 'rich',
  title: '蓝宝石',
  subtitle: '一级发展卡',
  score: '0',
  tone: 'blue',
  artTone: 'blue',
  cost: [
    { label: '3', tone: 'primary' },
    { label: '2', tone: 'green' },
    { label: '1', tone: 'secondary' },
  ],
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