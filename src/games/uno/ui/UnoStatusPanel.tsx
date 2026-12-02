import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PlayerBadge } from '@/components/game/PlayerBadge/PlayerBadge'
import type { UnoSeat } from '../domain/types'
import { unoSeatPlayerMeta } from '../seat-meta'
import { unoColorLabel, type UnoViewModel } from './uno-view-model'

export interface UnoStatusPanelProps {
  readonly vm: UnoViewModel
  readonly thinkingSeat: UnoSeat | null
  readonly onCatchUno: () => void
}

/** 侧栏：当前回合、出牌方向、最近一次出牌的效果，以及抓 UNO 入口。 */
export function UnoStatusPanel({ vm, thinkingSeat, onCatchUno }: UnoStatusPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{vm.result !== null ? '对局结束' : '对局进行中'}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {vm.result !== null ? (
          <div className="flex flex-col gap-1">
            <p className="text-2xl font-semibold tracking-tight">{vm.result.title}</p>
            <p className="text-sm text-muted-foreground">{vm.result.detail}</p>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <SeatBadge seat={vm.currentSeat} />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">{turnTitle(vm, thinkingSeat)}</p>
              <p className="text-xs text-muted-foreground">{turnHint(vm)}</p>
            </div>
          </div>
        )}

        {vm.canCatchUno ? (
          <Button variant="destructive" onClick={onCatchUno}>
            抓 UNO！罚抽两张
          </Button>
        ) : null}

        {vm.lastPlay !== null ? (
          <div className="flex flex-col gap-2 border-t pt-3">
            <p className="text-xs text-muted-foreground">最近一次出牌</p>
            <p className="text-sm">
              {vm.lastPlay.seatName}打出「{vm.lastPlay.cardLabel}」
            </p>
            <div className="flex flex-wrap gap-1.5 text-[0.7rem] text-muted-foreground">
              {vm.lastPlay.declaredColor === null ? null : (
                <span className="rounded-full border px-2 py-0.5">
                  指定为 {unoColorLabel(vm.lastPlay.declaredColor)}
                </span>
              )}
              {vm.lastPlay.skippedName === null ? null : (
                <span className="rounded-full border px-2 py-0.5">
                  {vm.lastPlay.skippedName}被跳过
                </span>
              )}
              {vm.lastPlay.drawnName !== null && vm.lastPlay.drawnCount > 0 ? (
                <span className="rounded-full border px-2 py-0.5">
                  {vm.lastPlay.drawnName}罚抽 {vm.lastPlay.drawnCount} 张
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
          <span>出牌方向</span>
          <span className="font-medium text-foreground">
            {vm.direction === 'forward' ? '顺时针' : '逆时针'}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>牌堆剩余</span>
          <span className="font-semibold tabular-nums text-foreground">
            {vm.drawPileCount} 张
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

function SeatBadge({ seat }: { readonly seat: UnoSeat | null }) {
  if (seat === null) {
    return <span aria-hidden="true" className="size-8 shrink-0 rounded-md bg-muted" />
  }
  const meta = unoSeatPlayerMeta(seat)
  return <PlayerBadge symbol={meta.symbol} color={meta.color} />
}

function turnTitle(vm: UnoViewModel, thinkingSeat: UnoSeat | null): string {
  if (thinkingSeat !== null) {
    return `${vm.seatNames[thinkingSeat]}思考中`
  }
  if (vm.currentSeatName === null) {
    return '等待开局'
  }
  return `轮到 ${vm.currentSeatName}`
}

function turnHint(vm: UnoViewModel): string {
  if (vm.result !== null) {
    return '本局已结束。'
  }
  const canAct =
    vm.canDraw ||
    vm.canPass ||
    vm.canCatchUno ||
    vm.canDeclareUno ||
    vm.hand.some((item) => item.playable)
  if (!canAct) {
    return vm.currentSeatName === null
      ? '等待下一位玩家行动。'
      : `等待 ${vm.currentSeatName} 出牌。`
  }
  if (vm.drawnCardId !== null) {
    return '打出刚抽到的牌，或点「停牌」留下它。'
  }
  if (vm.canCatchUno) {
    return `${vm.catchSeatName ?? '对方'}没喊 UNO，可以抓它罚抽两张。`
  }
  if (vm.canDeclareUno) {
    return '只剩两张牌：先喊 UNO，再打出下一张。'
  }
  return '点击能出的牌，或从牌堆抽一张。'
}