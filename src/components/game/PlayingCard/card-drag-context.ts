import { createContext, useContext, type RefObject } from 'react'

export interface CardDropEvent {
  readonly cardId: string
  readonly slotId: string
}

export interface CardSlotRegistration {
  readonly element: HTMLElement
  readonly acceptsRef: RefObject<((cardId: string) => boolean) | undefined>
}

export interface CardDragAreaContextValue {
  readonly hoveredSlotId: string | null
  readonly draggingCardId: string | null
  readonly registerSlot: (
    id: string,
    element: HTMLElement,
    acceptsRef: CardSlotRegistration['acceptsRef'],
  ) => () => void
  readonly startDrag: (cardId: string) => void
  readonly updateDrag: (
    cardId: string,
    point: { readonly x: number; readonly y: number },
  ) => void
  readonly endDrag: (
    cardId: string,
    point: { readonly x: number; readonly y: number },
  ) => void
}

export const CardDragAreaContext = createContext<CardDragAreaContextValue | null>(null)

/** 卡牌与槽位共享的拖拽上下文；不在区域内时返回 null。 */
export function useCardDragArea(): CardDragAreaContextValue | null {
  return useContext(CardDragAreaContext)
}