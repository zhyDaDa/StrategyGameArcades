import { PlayingCard } from '@/components/game/PlayingCard'
import { PlayerBadge } from '@/components/game/PlayerBadge/PlayerBadge'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/utils/cn'
import type { UnoCard, UnoSeat } from '../domain/types'
import { unoSeatPlayerMeta } from '../seat-meta'
import { toUnoCardFace } from './uno-card-face'
import { UnoTurnHighlight } from './UnoTurnHighlight'
import { unoCardLabel, type UnoHandCardView } from './uno-view-model'

const TILT_CLASSES = ['-rotate-2', '-rotate-1', 'rotate-0', 'rotate-1', 'rotate-2'] as const

export interface UnoHandProps {
  readonly seat: UnoSeat
  readonly label: string
  readonly hand: readonly UnoHandCardView[]
  readonly viewerTurn: boolean
  readonly unoDeclared: boolean
  readonly canDeclareUno: boolean
  readonly viewerUnoPending: boolean
  readonly onPlay: (card: UnoCard) => void
  readonly onDeclareUno: () => void
}

/** 我方手牌：可出的牌可点击，抽到的牌高亮；两张牌时亮出 UNO 按钮。 */
export function UnoHand({
  seat,
  label,
  hand,
  viewerTurn,
  unoDeclared,
  canDeclareUno,
  viewerUnoPending,
  onPlay,
  onDeclareUno,
}: UnoHandProps) {
  const drawnView = hand.find((item) => item.drawn)
  const meta = unoSeatPlayerMeta(seat)

  return (
    <section
      aria-label={`${label} 的手牌`}
      className="relative flex flex-col gap-3 rounded-xl border bg-card px-4 py-5"
    >
      {viewerTurn ? <UnoTurnHighlight /> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PlayerBadge symbol={meta.symbol} color={meta.color} />
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs tabular-nums text-muted-foreground">{hand.length} 张</span>
          {unoDeclared ? (
            <span className="rounded-full bg-[#b0453b] px-2 py-0.5 text-[0.65rem] font-black tracking-[0.12em] text-white">
              UNO!
            </span>
          ) : null}
          {viewerUnoPending ? (
            <span className="rounded-full border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-[0.65rem] font-semibold text-destructive">
              未喊 UNO · 其他玩家可抓
            </span>
          ) : null}
        </div>

        {canDeclareUno ? (
          <Button
            onClick={onDeclareUno}
            className="bg-[#b0453b] text-white hover:bg-[#9a3a32]"
          >
            喊 UNO！
          </Button>
        ) : null}
      </div>

      {drawnView !== undefined ? (
        <p className="text-xs text-muted-foreground">
          抽到了「{unoCardLabel(drawnView.card)}」：可以打出，或停牌把它留在手里。
        </p>
      ) : null}

      <div className="flex min-h-32 flex-wrap items-center justify-center gap-2 pt-2">
        {hand.map((item, index) => (
          <div
            key={item.card.id}
            className={cn(
              'relative',
              TILT_CLASSES[index % TILT_CLASSES.length],
              viewerTurn && !item.playable && !item.drawn && 'opacity-50',
            )}
          >
            <PlayingCard
              id={item.card.id}
              face={toUnoCardFace(item.card)}
              size="md"
              faceUp
              inspectable
              selected={item.drawn}
              onSelect={item.playable ? () => onPlay(item.card) : undefined}
              dealFrom={{ y: -120, rotate: -4 }}
              dealDelay={Math.min(index, 7) * 0.035}
            />
          </div>
        ))}
        {hand.length === 0 ? (
          <p className="text-sm text-muted-foreground">手牌已经出完。</p>
        ) : null}
      </div>
    </section>
  )
}