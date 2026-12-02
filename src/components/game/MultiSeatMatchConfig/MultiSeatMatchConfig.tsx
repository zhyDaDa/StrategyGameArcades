import { useMemo, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { ConfigDeck } from '@/components/game/ConfigDeck/ConfigDeck'
import { MatchConfigLayout } from '@/components/game/MatchConfigLayout/MatchConfigLayout'
import {
  MatchSeatSetup,
  type MatchSeatEntry,
} from '@/components/game/MatchSeatSetup/MatchSeatSetup'
import { SeatConfigPanel } from '@/components/game/SeatConfigPanel/SeatConfigPanel'
import { SEAT_ACCENT_CLASS, SEAT_KIND_META } from '@/presentation/match-setup/seat-kinds'
import type { AiGameTestContext } from '@/presentation/match-setup/ai-test-context'
import type { AiSeatConfig } from '@/presentation/match-setup/ai-config'
import { useSeatSetup } from '@/presentation/match-setup/useSeatSetup'
import type { SeatMatchConfig, SeatType } from '@/presentation/match-setup/types'
import {
  collectSeatIssues,
  type SeatVerificationMap,
} from '@/presentation/ai/seat-verification'

export interface MultiSeatMatchConfigViewProps<S extends string> {
  readonly header: ReactNode
  /** 全部可选席位，按对局顺序排列；实际使用前 `seatCount` 个。 */
  readonly seats: readonly MatchSeatEntry<S>[]
  readonly minSeats: number
  readonly maxSeats: number
  readonly defaultSeatCount: number
  readonly rulesSummary: string
  readonly testContext: AiGameTestContext
  readonly onStart: (config: SeatMatchConfig<S>) => void
  readonly countHint?: string
}

/**
 * 2–N 人通用对局配置：主页展示人数、席位概览与开局入口，
 * 具体席位设置通过整页翻页进入独立的玩家配置页。
 *
 * AI 席位必须在本次配置会话里通过真实测试，配置指纹变化后立即失效。
 */
export function MultiSeatMatchConfigView<S extends string>({
  header,
  seats,
  minSeats,
  maxSeats,
  defaultSeatCount,
  rulesSummary,
  testContext,
  onStart,
  countHint,
}: MultiSeatMatchConfigViewProps<S>) {
  const [seatCount, setSeatCount] = useState(() =>
    Math.min(Math.max(defaultSeatCount, minSeats), maxSeats, seats.length),
  )
  const activeSeats = useMemo(() => seats.slice(0, seatCount), [seatCount, seats])
  const activeIds = useMemo(
    () => seats.slice(0, seatCount).map((seat) => seat.id),
    [seatCount, seats],
  )
  const activeIdSet = useMemo(() => new Set(activeIds), [activeIds])

  const setup = useSeatSetup({
    seatIds: seats.map((seat) => seat.id),
    defaultYouSeat: seats[0].id,
    activeSeatIds: activeIds,
  })
  const [activeSeatId, setActiveSeatId] = useState<S | null>(null)
  const [lastSeatId, setLastSeatId] = useState<S | null>(null)
  const [verifications, setVerifications] = useState<SeatVerificationMap>({})

  const byId = new Map(setup.seats.map((seat) => [seat.id, seat]))
  const activeAssignments = setup.seats.filter((seat) => activeIdSet.has(seat.id))
  const humanCount = activeAssignments.filter((seat) => seat.type === 'human').length
  const issues = collectSeatIssues(activeAssignments, verifications)
  const lastSeat = seats.find((seat) => seat.id === lastSeatId)
  const lastAssignment = lastSeatId === null ? undefined : byId.get(lastSeatId)
  const verification = lastSeatId === null ? undefined : verifications[lastSeatId]

  function openSeat(id: S) {
    setLastSeatId(id)
    setActiveSeatId(id)
  }

  function closeSeat() {
    setActiveSeatId(null)
  }

  function changeCount(next: number) {
    setSeatCount(next)
    const nextIds = new Set(seats.slice(0, next).map((seat) => seat.id))
    if (activeSeatId !== null && !nextIds.has(activeSeatId)) {
      setActiveSeatId(null)
    }
  }

  function changeType(id: S, type: SeatType) {
    setup.setSeatType(id, type)
    setVerifications((current) => removeKey(current, id))
  }

  function changeAi(id: S, ai: AiSeatConfig | undefined) {
    setup.setSeatAi(id, ai)
  }

  function recordVerification(id: S, next: NonNullable<typeof verification>) {
    setVerifications((current) => ({ ...current, [id]: next }))
  }

  const countOptions = Array.from(
    { length: maxSeats - minSeats + 1 },
    (_, index) => minSeats + index,
  )

  const summary = (
    <div className="flex flex-col gap-1">
      <p className="text-sm">
        {humanCount === 0
          ? '全自动对弈'
          : `${humanCount} 位真人 · ${seatCount - humanCount} 个非人类席位`}
      </p>
      <ul className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
        {activeSeats.map((seat) => {
          const assignment = byId.get(seat.id)
          if (assignment === undefined) {
            return null
          }
          const meta = SEAT_KIND_META[assignment.type]
          const accent = SEAT_ACCENT_CLASS[meta.accent]
          return (
            <li key={seat.id} className="flex items-center gap-1.5">
              <span>{seat.label}</span>
              <span>·</span>
              <span className={accent.text}>{assignment.name ?? meta.label}</span>
              {setup.youSeat === seat.id ? <span>（房主）</span> : null}
            </li>
          )
        })}
      </ul>
    </div>
  )

  const main = (
    <div className="flex flex-col gap-10">
      {header}
      <MatchConfigLayout
        onStart={() =>
          onStart({
            seats: activeAssignments,
            youSeat: setup.youSeat,
          })
        }
        startLabel={humanCount === 0 ? '观看对局' : '开始对局'}
        startDisabled={issues.length > 0}
        summary={summary}
        footer={
          issues.length > 0 ? (
            <ul className="flex flex-col gap-1 text-xs text-destructive">
              {issues.slice(0, 3).map((issue) => (
                <li key={issue.seatId}>{issue.message}</li>
              ))}
              {issues.length > 3 ? <li>还有 {issues.length - 3} 个问题需要处理。</li> : null}
            </ul>
          ) : undefined
        }
      >
        {minSeats === maxSeats ? null : (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">玩家数量</p>
              <p className="text-xs text-muted-foreground">
                {countHint ?? `本局支持 ${minSeats}–${maxSeats} 人；减少人数时多出的席位配置会保留。`}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {countOptions.map((count) => (
                <Button
                  key={count}
                  size="sm"
                  variant={count === seatCount ? 'default' : 'outline'}
                  onClick={() => changeCount(count)}
                >
                  {count} 人
                </Button>
              ))}
            </div>
          </div>
        )}

        <MatchSeatSetup
          seats={activeSeats}
          assignments={activeAssignments}
          youSeat={setup.youSeat}
          onConfigure={openSeat}
        />

        <div className="rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
          {rulesSummary}
        </div>
      </MatchConfigLayout>
    </div>
  )

  const panel =
    activeSeatId !== null &&
    lastSeat !== undefined &&
    lastAssignment !== undefined &&
    activeIdSet.has(lastSeat.id) ? (
      <SeatConfigPanel<S>
        key={lastSeat.id}
        seat={lastSeat}
        assignment={lastAssignment}
        isHost={setup.youSeat === lastSeat.id}
        testContext={testContext}
        verification={verification}
        onTypeChange={(type: SeatType) => changeType(lastSeat.id, type)}
        onNameChange={(name) => setup.setSeatName(lastSeat.id, name)}
        onAiChange={(ai) => changeAi(lastSeat.id, ai)}
        onVerified={(next) => recordVerification(lastSeat.id, next)}
        onMakeHost={() => {
          setup.setSeatType(lastSeat.id, 'human')
          setVerifications((current) => removeKey(current, lastSeat.id))
          setup.setYouSeat(lastSeat.id)
        }}
        onClose={closeSeat}
      />
    ) : null

  return <ConfigDeck open={panel !== null} main={main} panel={panel} />
}

function removeKey(
  record: SeatVerificationMap,
  key: string,
): SeatVerificationMap {
  if (!(key in record)) {
    return record
  }
  const next = { ...record }
  delete next[key]
  return next
}