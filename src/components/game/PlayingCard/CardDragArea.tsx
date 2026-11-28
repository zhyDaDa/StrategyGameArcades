import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  CardDragAreaContext,
  type CardDragAreaContextValue,
  type CardDropEvent,
  type CardSlotRegistration,
} from './card-drag-context'

export interface CardDragAreaProps {
  readonly onDrop: (event: CardDropEvent) => void
  readonly children: ReactNode
  readonly className?: string
}

/**
 * 拖拽协调层：只负责“指针落在哪个槽位”和“槽位是否接受这张牌”。
 * 真正的落牌结果由调用方在 `onDrop` 里决定，组件不持有游戏状态。
 */
export function CardDragArea({ onDrop, children, className }: CardDragAreaProps) {
  const slotsRef = useRef(new Map<string, CardSlotRegistration>())
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null)
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null)

  const registerSlot = useCallback(
    (
      id: string,
      element: HTMLElement,
      acceptsRef: CardSlotRegistration['acceptsRef'],
    ) => {
      slotsRef.current.set(id, { element, acceptsRef })

      return () => {
        slotsRef.current.delete(id)
        setHoveredSlotId((current) => (current === id ? null : current))
      }
    },
    [],
  )

  const findSlot = useCallback(
    (cardId: string, point: { readonly x: number; readonly y: number }) => {
      for (const [id, slot] of slotsRef.current) {
        const rect = slot.element.getBoundingClientRect()
        const inside =
          point.x >= rect.left &&
          point.x <= rect.right &&
          point.y >= rect.top &&
          point.y <= rect.bottom

        if (!inside) {
          continue
        }

        const accepts = slot.acceptsRef.current

        if (accepts === undefined || accepts(cardId)) {
          return id
        }
      }

      return null
    },
    [],
  )

  const startDrag = useCallback((cardId: string) => {
    setDraggingCardId(cardId)
    setHoveredSlotId(null)
  }, [])

  const updateDrag = useCallback(
    (cardId: string, point: { readonly x: number; readonly y: number }) => {
      setHoveredSlotId(findSlot(cardId, point))
    },
    [findSlot],
  )

  const endDrag = useCallback(
    (cardId: string, point: { readonly x: number; readonly y: number }) => {
      const slotId = findSlot(cardId, point)
      setDraggingCardId(null)
      setHoveredSlotId(null)

      if (slotId !== null) {
        onDrop({ cardId, slotId })
      }
    },
    [findSlot, onDrop],
  )

  const value = useMemo<CardDragAreaContextValue>(
    () => ({
      hoveredSlotId,
      draggingCardId,
      registerSlot,
      startDrag,
      updateDrag,
      endDrag,
    }),
    [draggingCardId, endDrag, hoveredSlotId, registerSlot, startDrag, updateDrag],
  )

  return (
    <CardDragAreaContext.Provider value={value}>
      <div className={className}>{children}</div>
    </CardDragAreaContext.Provider>
  )
}