import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PlayerBadge } from '@/components/game/PlayerBadge/PlayerBadge'
import { PLAYER_SEAT_META, type PlayerSeat } from '@/presentation/player-seats/player-seats'
import type { DaVinciSeat } from '../domain/types'
import { relativeLabel, type DaVinciViewModel } from './davinci-view-model'

const SEAT_PLAYER: Record<DaVinciSeat, PlayerSeat> = {
  south: 'red',
  north: 'blue',
}

export interface DaVinciStatusPanelProps {
  readonly vm: DaVinciViewModel
  readonly thinkingSeat: DaVinciSeat | null
}

/** 侧栏状态：当前轮到谁、正在做什么、上一次猜牌结果。 */
export function DaVinciStatusPanel({ vm, thinkingSeat }: DaVinciStatusPanelProps) {
  const title =
    vm.result !== null ? '对局结束' : vm.status === 'setup' ? '摆牌阶段' : '对局进行中'

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {vm.result !== null ? (
          <div className="flex flex-col gap-1">
            <p className="text-2xl font-semibold tracking-tight">{vm.result.title}</p>
            <p className="text-sm text-muted-foreground">{vm.result.detail}</p>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            {vm.currentSeat === null ? (
              <span aria-hidden="true" className="size-8 shrink-0 rounded-md bg-muted" />
            ) : (
              <SeatBadge seat={vm.currentSeat} />
            )}
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">{turnTitle(vm, thinkingSeat)}</p>
              <p className="text-xs text-muted-foreground">{stageHint(vm)}</p>
            </div>
          </div>
        )}

        {vm.correctGuessesThisTurn > 0 && vm.result === null ? (
          <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
            <span>本轮已连猜</span>
            <span className="font-semibold tabular-nums text-foreground">
              {vm.correctGuessesThisTurn} 次
            </span>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

function SeatBadge({ seat }: { readonly seat: DaVinciSeat }) {
  const meta = PLAYER_SEAT_META[SEAT_PLAYER[seat]]
  return <PlayerBadge symbol={meta.symbol} color={meta.color} />
}

function turnTitle(vm: DaVinciViewModel, thinkingSeat: DaVinciSeat | null): string {
  if (thinkingSeat !== null) {
    return `${relativeLabel(thinkingSeat, vm.viewer)}思考中`
  }
  if (vm.currentSeat === null) {
    return '等待开局'
  }
  return `轮到${relativeLabel(vm.currentSeat, vm.viewer)}`
}

function stageHint(vm: DaVinciViewModel): string {
  const viewerTurn = vm.viewer !== null && vm.currentSeat === vm.viewer
  if (vm.status === 'setup') {
    if (!viewerTurn) {
      return '对方正在调整手牌。'
    }
    const hasJoker = vm.bottom.tiles.some((tile) => tile.isJoker === true)
    return hasJoker
      ? '把鬼牌拖到想要的缝隙，然后确认摆放。'
      : '确认手牌顺序，然后开始对局。'
  }
  if (vm.stage === 'draw') {
    return viewerTurn ? '点击上方的黑 / 白牌堆抽一张牌。' : '对方正在抽牌。'
  }
  if (vm.stage === 'place') {
    if (!viewerTurn) {
      return '对方正在摆牌。'
    }
    return vm.pending?.tile.isJoker === true
      ? '把抽到的鬼牌拖到你想要的缝隙。'
      : '把抽到的数字牌拖进保持升序的缝隙；鬼牌两侧都能放。'
  }
  if (vm.stage === 'guess') {
    if (!viewerTurn) {
      return '对方正在猜你的暗牌。'
    }
    return vm.correctGuessesThisTurn > 0
      ? '猜对了！可以继续猜，或结束回合。'
      : '点选对方一张暗牌，猜它的数值。'
  }
  return ''
}