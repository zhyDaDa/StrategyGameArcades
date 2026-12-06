import { useSyncExternalStore } from 'react'

/**
 * 卡牌放大方式：自动 = 鼠标悬停一段时间后放大；double-click = 悬停不放大，双击放大。
 */
export const CARD_INSPECT_MODES = ['auto', 'double-click'] as const

export type CardInspectMode = (typeof CARD_INSPECT_MODES)[number]

/** 可选的悬停延时（毫秒），单位与 Motion 的 setTimeout 一致。 */
export const CARD_INSPECT_DELAYS = [200, 520, 900] as const

export type CardInspectDelay = (typeof CARD_INSPECT_DELAYS)[number]

export const CARD_INSPECT_DELAY_LABELS: Record<CardInspectDelay, string> = {
  200: '快速',
  520: '标准',
  900: '从容',
}

export const DEFAULT_CARD_INSPECT_DELAY: CardInspectDelay = 520

export interface CardInspectPreference {
  readonly mode: CardInspectMode
  readonly hoverDelayMs: CardInspectDelay
}

/** 卡牌偏好只存用户本地，与存档、账号无关。 */
export const CARD_INSPECT_STORAGE_KEY = 'table.card-inspect.v1'

const DEFAULT_PREFERENCE: CardInspectPreference = {
  mode: 'auto',
  hoverDelayMs: DEFAULT_CARD_INSPECT_DELAY,
}

const listeners = new Set<() => void>()

function isMode(value: unknown): value is CardInspectMode {
  return CARD_INSPECT_MODES.includes(value as CardInspectMode)
}

function isDelay(value: unknown): value is CardInspectDelay {
  return CARD_INSPECT_DELAYS.includes(value as CardInspectDelay)
}

function readPreference(): CardInspectPreference {
  try {
    const raw = window.localStorage.getItem(CARD_INSPECT_STORAGE_KEY)
    if (raw === null) {
      return DEFAULT_PREFERENCE
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_PREFERENCE
    }
    const record = parsed as Record<string, unknown>
    return {
      mode: isMode(record.mode) ? record.mode : DEFAULT_PREFERENCE.mode,
      hoverDelayMs: isDelay(record.hoverDelayMs)
        ? record.hoverDelayMs
        : DEFAULT_PREFERENCE.hoverDelayMs,
    }
  } catch {
    return DEFAULT_PREFERENCE
  }
}

let snapshot: CardInspectPreference = readPreference()

function commit(next: CardInspectPreference): void {
  snapshot = next
  window.localStorage.setItem(CARD_INSPECT_STORAGE_KEY, JSON.stringify(next))
  listeners.forEach((listener) => listener())
}

/** 卡牌放大偏好的唯一持有者；组件通过 useCardInspectPreference 订阅。 */
export const cardInspectPreferences = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getSnapshot(): CardInspectPreference {
    return snapshot
  },
  setMode(mode: CardInspectMode): void {
    if (mode === snapshot.mode) {
      return
    }
    commit({ ...snapshot, mode })
  },
  setHoverDelay(hoverDelayMs: CardInspectDelay): void {
    if (hoverDelayMs === snapshot.hoverDelayMs) {
      return
    }
    commit({ ...snapshot, hoverDelayMs })
  },
}

export function useCardInspectPreference(): CardInspectPreference {
  return useSyncExternalStore(
    cardInspectPreferences.subscribe,
    cardInspectPreferences.getSnapshot,
    cardInspectPreferences.getSnapshot,
  )
}