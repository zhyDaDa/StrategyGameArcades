import { useState } from 'react'
import { MotionConfig } from 'motion/react'
import { Button } from '@/components/ui/button'
import { MessageBar } from '@/components/game/MessageBar/MessageBar'
import type { UnoCard, UnoColor, UnoSeat } from '../domain/types'
import { UnoActionBar } from './UnoActionBar'
import { UnoColorPicker } from './UnoColorPicker'
import { UnoHand } from './UnoHand'
import { UnoOpponents } from './UnoOpponents'
import { UnoStatusPanel } from './UnoStatusPanel'
import { UnoTablePiles } from './UnoTablePiles'
import {
  unoCardLabel,
  type UnoViewModel,
} from './uno-view-model'

export interface UnoViewMessage {
  readonly type: 'info' | 'error'
  readonly text: string
}

export interface UnoViewProps {
  readonly vm: UnoViewModel
  readonly thinkingSeat: UnoSeat | null
  readonly message: UnoViewMessage | null
  readonly onDismissMessage: () => void
  readonly onRetry?: () => void
  readonly onPlayCard: (cardId: string, color?: UnoColor) => void
  readonly onDraw: () => void
  readonly onPass: () => void
  readonly onDeclareUno: () => void
  readonly onCatchUno: () => void
  readonly onRestart: () => void
  readonly onBackToConfig: () => void
}

export function UnoView(props: UnoViewProps) {
  const { vm } = props
  const [wildPick, setWildPick] = useState<{
    readonly cardId: string
    readonly hand: UnoViewModel['hand']
  } | null>(null)

  // 手牌引用一旦变化（出牌、抽牌、重开），尚未落色的万能牌选择自动失效，
  // 避免下一回合或下一局里旧选择意外重新弹出。
  const wildView =
    wildPick === null || wildPick.hand !== vm.hand
      ? undefined
      : vm.hand.find((item) => item.card.id === wildPick.cardId)
  const pickerOpen = wildView !== undefined && wildView.playable

  function handlePlay(card: UnoCard) {
    if (card.color === null) {
      setWildPick({ cardId: card.id, hand: vm.hand })
      return
    }
    setWildPick(null)
    props.onPlayCard(card.id)
  }

  function handlePickColor(color: UnoColor) {
    if (wildView === undefined) {
      return
    }
    props.onPlayCard(wildView.card.id, color)
    setWildPick(null)
  }

  function handleDraw() {
    setWildPick(null)
    props.onDraw()
  }

  function handlePass() {
    setWildPick(null)
    props.onPass()
  }

  return (
    /**
     * 发牌、出牌落桌与 UNO 警示都是这款游戏的核心反馈；
     * reduced-motion 会把位移与缩放直接跳到终值，只在本游戏子树内覆盖系统偏好。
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

          <UnoOpponents opponents={vm.opponents} thinkingSeat={props.thinkingSeat} />

          {vm.result !== null ? (
            <div className="rounded-xl border bg-card p-6 text-center">
              <p className="text-2xl font-semibold tracking-tight">{vm.result.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{vm.result.detail}</p>
              <Button className="mt-4" onClick={props.onRestart}>
                再来一局
              </Button>
            </div>
          ) : (
            <UnoTablePiles
              drawPileCount={vm.drawPileCount}
              discardTop={vm.discardTop}
              currentColor={vm.currentColor}
              canDraw={vm.canDraw}
              canPass={vm.canPass}
              onDraw={handleDraw}
              onPass={handlePass}
            />
          )}

          {pickerOpen ? (
            <UnoColorPicker
              cardLabel={unoCardLabel(wildView.card)}
              onPick={handlePickColor}
              onCancel={() => setWildPick(null)}
            />
          ) : null}

          <UnoHand
            seat={vm.handSeat}
            label={vm.handSeatName}
            hand={vm.hand}
            viewerTurn={vm.canDraw || vm.canPass || vm.hand.some((item) => item.playable)}
            unoDeclared={vm.unoDeclared}
            canDeclareUno={vm.canDeclareUno}
            viewerUnoPending={vm.handSeatUnoPending}
            onPlay={handlePlay}
            onDeclareUno={props.onDeclareUno}
          />
        </div>

        <aside className="flex flex-col gap-4">
          <UnoStatusPanel
            vm={vm}
            thinkingSeat={props.thinkingSeat}
            onCatchUno={props.onCatchUno}
          />
          <UnoActionBar
            finished={vm.result !== null}
            onRestart={props.onRestart}
            onBackToConfig={props.onBackToConfig}
          />
        </aside>
      </div>
    </MotionConfig>
  )
}