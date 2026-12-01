import { useLayoutEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import type { CardDragEvent } from '@/components/game/PlayingCard'
import { MessageBar } from '@/components/game/MessageBar/MessageBar'
import { Button } from '@/components/ui/button'
import type { DaVinciColor, DaVinciGuess, DaVinciObservedTile, DaVinciSeat } from '../domain/types'
import { DaVinciActionBar } from './DaVinciActionBar'
import { DaVinciGuessPanel } from './DaVinciGuessPanel'
import { DaVinciGuessResultBanner } from './DaVinciGuessResultBanner'
import { DaVinciPileBar } from './DaVinciPileBar'
import { DaVinciRow, type DaVinciDropSettle } from './DaVinciRow'
import { DaVinciSetupPanel } from './DaVinciSetupPanel'
import { DaVinciStatusPanel } from './DaVinciStatusPanel'
import { DaVinciTile, type DaVinciSpotlightTone } from './DaVinciTile'
import {
  captureGapGeometry,
  resolveGapIndex,
  resolveNumberInsertIndex,
  type DragPoint,
  type GapGeometry,
} from './davinci-drag'
import { relativeLabel, type DaVinciViewModel } from './davinci-view-model'

export interface DaVinciViewMessage {
  readonly type: 'info' | 'error'
  readonly text: string
}

export interface DaVinciViewProps {
  readonly vm: DaVinciViewModel
  /** 会话版本号：落牌后用它判断牌行是否真的换成了新状态。 */
  readonly version: number
  readonly thinkingSeat: DaVinciSeat | null
  readonly message: DaVinciViewMessage | null
  readonly onDismissMessage: () => void
  readonly onRetry?: () => void
  readonly onDraw: (color: DaVinciColor) => void
  readonly onPlace: (index: number) => void
  readonly onPositionJoker: (tileId: string, index: number) => void
  readonly onSetupReady: () => void
  readonly onGuess: (targetTileId: string, guess: DaVinciGuess) => void
  readonly onStopGuessing: () => void
  readonly onRestart: () => void
  readonly onBackToConfig: () => void
}

export function DaVinciView(props: DaVinciViewProps) {
  const { vm, version } = props
  const [guessTargetId, setGuessTargetId] = useState<string | null>(null)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null)
  const [dropSettles, setDropSettles] = useState<Record<string, DaVinciDropSettle>>({})
  const bottomRowRef = useRef<HTMLDivElement | null>(null)
  const dragGeometryRef = useRef<GapGeometry | null>(null)
  /** 已提交、等待牌行真正变化的落牌；拿到新牌行前继续保持落点预览。 */
  const pendingDropRef = useRef<{
    readonly tileId: string
    readonly token: number
    readonly version: number
    readonly settle: { readonly dx: number; readonly dy: number } | null
  } | null>(null)
  const dropTokenRef = useRef(0)

  const viewerTurn =
    vm.viewer !== null && vm.currentSeat === vm.viewer && vm.status !== 'completed'
  const setupActive = viewerTurn && vm.status === 'setup'
  const placeActive = viewerTurn && vm.stage === 'place' && vm.pending !== null
  const guessActive = viewerTurn && vm.stage === 'guess'

  const setupJokers = setupActive ? vm.bottom.tiles.filter((tile) => tile.isJoker === true) : []
  const jokerIds = new Set(setupJokers.map((tile) => tile.id))

  const hiddenTop = vm.top.tiles.filter((tile) => tile.hidden)
  const activeTarget =
    guessActive && guessTargetId !== null && hiddenTop.some((tile) => tile.id === guessTargetId)
      ? guessTargetId
      : null
  const targetTile =
    activeTarget === null
      ? null
      : (hiddenTop.find((tile) => tile.id === activeTarget) ?? null)
  const targetIndex =
    activeTarget === null ? -1 : vm.top.tiles.findIndex((tile) => tile.id === activeTarget)

  const pendingTileId = vm.pending?.tile.id ?? null

  /** 上一次猜牌相关的牌：被猜的目标与猜错的代价牌各自所在的牌行描边。 */
  function spotlightFor(rowSeat: DaVinciSeat): {
    readonly id: string | null
    readonly tone: DaVinciSpotlightTone | null
  } {
    const result = vm.guessResult
    if (result === null) {
      return { id: null, tone: null }
    }
    if (result.targetSeat === rowSeat) {
      return {
        id: result.targetTileId,
        tone: result.correct ? 'hit' : 'miss',
      }
    }
    if (result.seat === rowSeat && result.penaltyTileId !== null) {
      return { id: result.penaltyTileId, tone: 'miss' }
    }
    return { id: null, tone: null }
  }

  const topSpotlight = spotlightFor(vm.top.seat)
  const bottomSpotlight = spotlightFor(vm.bottom.seat)

  /**
   * 落牌提交后，先保持落点预览，等牌行真正变成新顺序再收尾：
   * 否则牌行会先缩成三张、再撑回四张，出现一次回弹。
   * 在 layout effect 里同步完成「收起预览 + 记录落定偏移」，
   * 两次提交会合并到绘制前，玩家看不到中间帧。
   */
  /* eslint-disable react-hooks/set-state-in-effect -- 提交后的预览收尾必须与绘制同帧完成，否则会露出回弹中间帧 */
  useLayoutEffect(() => {
    const pending = pendingDropRef.current
    if (pending === null || version === pending.version) {
      return
    }

    pendingDropRef.current = null
    dragGeometryRef.current = null
    setHoverIndex(null)
    setDraggingTileId(null)

    if (pending.settle !== null) {
      const { tileId, token, settle } = pending
      setDropSettles((current) => ({
        ...current,
        [tileId]: { token, dx: settle.dx, dy: settle.dy },
      }))
    }
  }, [version])
  /* eslint-enable react-hooks/set-state-in-effect */

  /** 释放时卡片的实际位置与目标槽位中心之差，作为落定动画的起点。 */
  function settleOffsetFor(
    container: HTMLElement,
    tileId: string,
    targetIndex: number,
    point: DragPoint,
  ): { readonly dx: number; readonly dy: number } {
    const geometry = dragGeometryRef.current
    if (geometry === null) {
      return { dx: 0, dy: 0 }
    }

    const card = Array.from(container.querySelectorAll<HTMLElement>('[data-card-id]')).find(
      (element) => element.dataset.cardId === tileId,
    )
    const rect = card?.getBoundingClientRect()
    const scrollX = window.scrollX
    const scrollY = window.scrollY
    const cardX = rect === undefined ? point.x : rect.left + rect.width / 2 + scrollX
    const cardY = rect === undefined ? point.y : rect.top + rect.height / 2 + scrollY
    const slot = geometry.slots[targetIndex]
    const targetX = slot === undefined ? point.x : (slot.left + slot.right) / 2
    const targetY =
      slot === undefined ? point.y : (geometry.top + geometry.bottom) / 2

    return { dx: cardX - targetX, dy: cardY - targetY }
  }

  /**
   * 当前拖拽在这一排里的插入缝隙；数字牌固定为正确顺序的位置。
   * 牌行在拖拽中会收缩让位，落点一律以拖拽开始时冻结的「隐形容器」为准，
   * 不读取实时 DOM，避免预览缝隙开合引起左右抖动。
   */
  function previewGapFor(cardId: string, point: DragPoint): number | null {
    const geometry = dragGeometryRef.current
    if (geometry === null) {
      return null
    }

    if (placeActive && cardId === pendingTileId && vm.pending !== null) {
      const tile = vm.pending.tile
      const nearest = resolveGapIndex(geometry, point)
      if (nearest === null) {
        return null
      }
      return tile.rank === null ? nearest : resolveNumberInsertIndex(vm.bottom.tiles, tile, nearest)
    }

    if (setupActive && jokerIds.has(cardId)) {
      return resolveGapIndex(geometry, point)
    }

    return null
  }

  function handleDragStart(event: CardDragEvent) {
    const container = bottomRowRef.current
    if (container === null) {
      return
    }

    dragGeometryRef.current = captureGapGeometry(container)

    if (setupActive && jokerIds.has(event.cardId)) {
      setDraggingTileId(event.cardId)
      const sourceIndex = vm.bottom.tiles.findIndex((tile) => tile.id === event.cardId)
      setHoverIndex(sourceIndex < 0 ? null : sourceIndex)
      return
    }

    setHoverIndex(previewGapFor(event.cardId, event.point))
  }

  function handleDragMove(event: CardDragEvent) {
    const index = previewGapFor(event.cardId, event.point)
    setHoverIndex((current) => (current === index ? current : index))
  }

  function handleDragRelease(event: CardDragEvent) {
    const index = previewGapFor(event.cardId, event.point)
    const container = bottomRowRef.current

    // 鬼牌在牌行内换位：先保持落点预览，提交后由 layout effect 收尾并飞回槽位。
    if (index !== null && container !== null && setupActive && jokerIds.has(event.cardId)) {
      const from = vm.bottom.tiles.findIndex((tile) => tile.id === event.cardId)
      const targetIndex = from < index ? index - 1 : index
      dropTokenRef.current += 1
      pendingDropRef.current = {
        tileId: event.cardId,
        token: dropTokenRef.current,
        version,
        settle: settleOffsetFor(container, event.cardId, targetIndex, event.point),
      }
      props.onPositionJoker(event.cardId, index)
      return
    }

    // 抽到的牌落进牌行：同样保持预览，等新牌行出现后再收起缝隙。
    if (index !== null && placeActive && event.cardId === pendingTileId) {
      dropTokenRef.current += 1
      pendingDropRef.current = {
        tileId: event.cardId,
        token: dropTokenRef.current,
        version,
        settle: null,
      }
      props.onPlace(index)
      return
    }

    dragGeometryRef.current = null
    setHoverIndex(null)
    setDraggingTileId(null)
  }

  function handleDropSettleComplete(tileId: string) {
    setDropSettles((current) => {
      if (!(tileId in current)) {
        return current
      }
      const next = { ...current }
      delete next[tileId]
      return next
    })
  }

  return (
    /**
     * 翻牌、拖牌与落点吸附是这款游戏的核心反馈；reduced-motion 会把
     * rotateY / 位移直接跳到终值，等于藏掉整个过程。仅在本游戏子树内忽略系统偏好。
     */
    <MotionConfig reducedMotion="never">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {props.message !== null ? (
            <MessageBar
              tone={props.message.type}
              text={props.message.text}
              onDismiss={props.onDismissMessage}
              onRetry={props.message.type === 'error' ? props.onRetry : undefined}
            />
          ) : null}

          <DaVinciPileBar
            pileCounts={vm.pileCounts}
            canDraw={viewerTurn && vm.stage === 'draw'}
            onDraw={props.onDraw}
          />

          <div className="flex flex-col gap-4">
            <section
              aria-label="对手牌行"
              className="rounded-xl border bg-card px-3 py-6"
            >
              <DaVinciRow
                row={vm.top}
                guessable={guessActive}
                selectedTileId={activeTarget}
                onSelectTile={setGuessTargetId}
                pulseSelectable={guessActive && activeTarget === null}
                spotlightTileId={topSpotlight.id}
                spotlightTone={topSpotlight.tone}
                hoverIndex={null}
              />
            </section>

            <CenterZone
              vm={vm}
              viewerTurn={viewerTurn}
              placeActive={placeActive}
              guessActive={guessActive}
              targetTile={targetTile}
              targetIndex={targetIndex}
              thinkingSeat={props.thinkingSeat}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragRelease={handleDragRelease}
              onGuess={(guess) => {
                if (targetTile !== null) {
                  const id = targetTile.id
                  setGuessTargetId(null)
                  props.onGuess(id, guess)
                }
              }}
              onCancelGuess={() => setGuessTargetId(null)}
              onStopGuessing={props.onStopGuessing}
            />

            <section
              aria-label="我方牌行"
              className="rounded-xl border bg-card px-3 py-6"
            >
              <DaVinciRow
                row={vm.bottom}
                guessable={false}
                selectedTileId={null}
                draggableJokerIds={jokerIds}
                draggingTileId={draggingTileId}
                spotlightTileId={bottomSpotlight.id}
                spotlightTone={bottomSpotlight.tone}
                hoverIndex={hoverIndex}
                dropSettles={dropSettles}
                onDropSettleComplete={handleDropSettleComplete}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragRelease={handleDragRelease}
                containerRef={bottomRowRef}
              />
            </section>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <DaVinciStatusPanel vm={vm} thinkingSeat={props.thinkingSeat} />
          {setupActive ? (
            <DaVinciSetupPanel
              hasJoker={setupJokers.length > 0}
              onConfirm={props.onSetupReady}
            />
          ) : null}
          <DaVinciActionBar
            finished={vm.result !== null}
            onRestart={props.onRestart}
            onBackToConfig={props.onBackToConfig}
          />
        </aside>
      </div>
    </MotionConfig>
  )
}

interface CenterZoneProps {
  readonly vm: DaVinciViewModel
  readonly viewerTurn: boolean
  readonly placeActive: boolean
  readonly guessActive: boolean
  readonly targetTile: DaVinciObservedTile | null
  readonly targetIndex: number
  readonly thinkingSeat: DaVinciSeat | null
  readonly onDragStart: (event: CardDragEvent) => void
  readonly onDragMove: (event: CardDragEvent) => void
  readonly onDragRelease: (event: CardDragEvent) => void
  readonly onGuess: (guess: DaVinciGuess) => void
  readonly onCancelGuess: () => void
  readonly onStopGuessing: () => void
}

function CenterZone({
  vm,
  viewerTurn,
  placeActive,
  guessActive,
  targetTile,
  targetIndex,
  thinkingSeat,
  onDragStart,
  onDragMove,
  onDragRelease,
  onGuess,
  onCancelGuess,
  onStopGuessing,
}: CenterZoneProps) {
  if (vm.result !== null) {
    return (
      <div className="rounded-xl border bg-card p-6 text-center">
        <p className="text-2xl font-semibold tracking-tight">{vm.result.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{vm.result.detail}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {vm.guessResult !== null ? (
        <DaVinciGuessResultBanner
          key={`${vm.guessResult.seat}-${vm.guessResult.targetTileId}-${vm.guessResult.guessLabel}-${vm.guessResult.correct}`}
          result={vm.guessResult}
          viewer={vm.viewer}
        />
      ) : null}
      <StageContent
        vm={vm}
        viewerTurn={viewerTurn}
        placeActive={placeActive}
        guessActive={guessActive}
        targetTile={targetTile}
        targetIndex={targetIndex}
        thinkingSeat={thinkingSeat}
        onDragStart={onDragStart}
        onDragMove={onDragMove}
        onDragRelease={onDragRelease}
        onGuess={onGuess}
        onCancelGuess={onCancelGuess}
        onStopGuessing={onStopGuessing}
      />
    </div>
  )
}

/** 中央区域在当前阶段的操作内容；猜牌结果横幅始终显示在它上方。 */
function StageContent({
  vm,
  viewerTurn,
  placeActive,
  guessActive,
  targetTile,
  targetIndex,
  thinkingSeat,
  onDragStart,
  onDragMove,
  onDragRelease,
  onGuess,
  onCancelGuess,
  onStopGuessing,
}: CenterZoneProps) {
  if (placeActive && vm.pending !== null) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">抽到的牌 · 拖到你的牌行</p>
        <DaVinciTile
          tile={vm.pending.tile}
          size="sm"
          draggable
          layoutId={vm.pending.tile.id}
          onDragStart={onDragStart}
          onDragMove={onDragMove}
          onDragRelease={onDragRelease}
          className="cursor-grab active:cursor-grabbing"
        />
        <p className="text-xs text-muted-foreground">
          {vm.pending.tile.isJoker === true
            ? '鬼牌放在想要的缝隙；数字牌会在正确的位置撑开。'
            : '数字牌只能落在保持升序的缝隙；鬼牌两侧都可以。'}
        </p>
      </div>
    )
  }

  if (guessActive) {
    return (
      <div className="flex flex-col gap-2">
        {targetTile !== null && targetTile.color !== null ? (
          <DaVinciGuessPanel
            color={targetTile.color}
            targetIndex={targetIndex}
            onGuess={onGuess}
            onCancel={onCancelGuess}
          />
        ) : (
          <div className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
            点选上方任意一张暗牌开始猜测。
          </div>
        )}
        {vm.correctGuessesThisTurn > 0 ? (
          <Button variant="outline" onClick={onStopGuessing}>
            结束回合（本轮已猜对 {vm.correctGuessesThisTurn} 次）
          </Button>
        ) : null}
      </div>
    )
  }

  if (thinkingSeat !== null) {
    return (
      <div className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
        {relativeLabel(thinkingSeat, vm.viewer)}正在思考…
      </div>
    )
  }

  if (!viewerTurn && (vm.stage === 'guess' || vm.stage === 'place')) {
    return (
      <div className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
        等待对手行动…
      </div>
    )
  }

  return null
}