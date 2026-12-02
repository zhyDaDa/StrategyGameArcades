import { useEffect, useMemo, useState } from 'react'
import { buildSeatPlayers } from '@/app/match-players/buildSeatPlayers'
import type { HumanController } from '@/controllers/HumanController'
import type { PlayerId } from '@/core/contracts/player'
import { GameSession } from '@/core/session/GameSession'
import { UnoHeuristicController } from '@/games/uno/ai/UnoHeuristicController'
import {
  DEFAULT_UNO_MATCH_CONFIG,
  UNO_EFFECT_SETTLE_MS,
  UNO_RULES_SUMMARY,
  unoMatchConfigSchema,
  type UnoMatchConfig,
} from '@/games/uno/config/match-config'
import {
  UnoGame,
  isUnoSeat,
  type UnoAction,
  type UnoColor,
  type UnoEvent,
  type UnoObservation,
  type UnoSeat,
  type UnoState,
} from '@/games/uno'
import { buildUnoSeatNames } from '@/games/uno/seat-meta'
import { UnoView, type UnoViewMessage } from '@/games/uno/ui/UnoView'
import { toUnoViewModel } from '@/games/uno/ui/uno-view-model'
import { useGameMatch, type MatchPlayer } from '@/presentation/hooks/useGameMatch'
import { gameConfigPath, useRouter } from '@/routers'
import { readStoredMatch, saveStoredMatch } from '../../match-storage'

type UnoSession = GameSession<UnoState, UnoAction, UnoObservation, UnoEvent>
type UnoHuman = HumanController<UnoObservation, UnoAction>

const GAME_ID = 'uno'

interface UnoMatchBundle {
  readonly game: UnoGame
  readonly config: UnoMatchConfig
  readonly initialState: UnoState
  readonly notice: string | null
}

interface UnoSeats {
  readonly players: ReadonlyMap<PlayerId, MatchPlayer<UnoObservation, UnoAction>>
  readonly humans: ReadonlyMap<UnoSeat, UnoHuman>
}

export function UnoMatch() {
  const { navigate } = useRouter()
  const [bundle] = useState(createBundle)
  const seats = useMemo(() => createSeats(bundle.game, bundle.config), [bundle])
  const session = useMemo<UnoSession>(
    () => new GameSession(bundle.game, { initialState: bundle.initialState }),
    [bundle],
  )
  const { snapshot, error, thinkingPlayerId, clearError, retry } = useGameMatch({
    session,
    players: seats.players,
    botDelayMs: (next) =>
      next.lastTransition.events.some(
        (event) => event.type === 'cards.drawn' || event.type === 'uno.caught',
      )
        ? UNO_EFFECT_SETTLE_MS
        : 0,
  })

  const [notice, setNotice] = useState<string | null>(bundle.notice)
  const [storageError, setStorageError] = useState<Error | null>(null)

  useEffect(() => {
    try {
      saveStoredMatch(GAME_ID, {
        config: bundle.config,
        save: bundle.game.serialize({ ...snapshot.state }),
      })
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 清除上一次 localStorage 写入错误
      setStorageError(null)
    } catch (err) {
      setStorageError(toError(err))
    }
  }, [bundle, snapshot.state, snapshot.version])

  const viewer = bundle.config.youSeat
  const names = useMemo(() => buildUnoSeatNames(bundle.config.seats), [bundle.config])
  const currentSeat: UnoSeat | null =
    snapshot.currentPlayer !== null && isUnoSeat(snapshot.currentPlayer)
      ? snapshot.currentPlayer
      : null
  const activeHumanSeat =
    currentSeat !== null && seats.humans.has(currentSeat) ? currentSeat : null
  const thinkingSeat: UnoSeat | null =
    thinkingPlayerId !== null && isUnoSeat(thinkingPlayerId)
      ? thinkingPlayerId
      : activeHumanSeat === null && currentSeat !== null
        ? currentSeat
        : null

  const vm = toUnoViewModel(snapshot.state, {
    viewer,
    interactiveSeat: activeHumanSeat,
    names,
  })
  const message = pickMessage(error, storageError, notice)

  function submit(action: UnoAction) {
    if (activeHumanSeat === null || snapshot.result !== null) {
      return
    }
    const human = seats.humans.get(activeHumanSeat)
    if (human === undefined) {
      return
    }
    human.submit(action)
  }

  function handleRestart() {
    session.reset()
    setNotice(null)
    clearError()
  }

  function dismissMessage() {
    if (error !== null) {
      clearError()
      return
    }
    if (storageError !== null) {
      setStorageError(null)
      return
    }
    setNotice(null)
  }

  return (
    <UnoView
      vm={vm}
      thinkingSeat={thinkingSeat}
      message={message}
      onDismissMessage={dismissMessage}
      onRetry={error !== null ? retry : undefined}
      onPlayCard={(cardId: string, color?: UnoColor) => submit({ type: 'playCard', cardId, color })}
      onDraw={() => submit({ type: 'draw' })}
      onPass={() => submit({ type: 'pass' })}
      onDeclareUno={() => submit({ type: 'declareUno' })}
      onCatchUno={() => submit({ type: 'catchUno' })}
      onRestart={handleRestart}
      onBackToConfig={() => navigate(gameConfigPath(GAME_ID))}
    />
  )
}

function createBundle(): UnoMatchBundle {
  const fallback = (notice: string | null): UnoMatchBundle => {
    const config = DEFAULT_UNO_MATCH_CONFIG
    const game = new UnoGame(config.seats.map((seat) => seat.id))
    return {
      game,
      config,
      initialState: game.createInitialState(),
      notice,
    }
  }

  const stored = readStoredMatch(GAME_ID)
  if (!stored.ok) {
    if (stored.reason === 'invalid') {
      return fallback('本局快照无法读取，已使用默认配置重新开局。')
    }
    return fallback(null)
  }

  const parsedConfig = unoMatchConfigSchema.safeParse(stored.match.config)
  if (!parsedConfig.success) {
    return fallback('本局配置无法识别，已使用默认配置重新开局。')
  }

  const config = parsedConfig.data
  const game = new UnoGame(config.seats.map((seat) => seat.id))

  try {
    return {
      game,
      config,
      initialState: game.restore(stored.match.save),
      notice: null,
    }
  } catch (error) {
    console.error('[uno] 存档恢复失败', error)
    return {
      game,
      config,
      initialState: game.createInitialState(),
      notice: '本局存档与当前规则版本不兼容，已按原配置重新开局。',
    }
  }
}

function createSeats(game: UnoGame, config: UnoMatchConfig): UnoSeats {
  const built = buildSeatPlayers(config, {
    gameId: GAME_ID,
    gameName: 'UNO',
    rulesSummary: UNO_RULES_SUMMARY,
    parseAction: (raw) => game.parseAction(raw),
    createAlgorithm: (id) => new UnoHeuristicController(id),
  })
  return {
    players: built.players,
    humans: built.humans,
  }
}

function pickMessage(
  error: Error | null,
  storageError: Error | null,
  notice: string | null,
): UnoViewMessage | null {
  if (error !== null) {
    return { type: 'error', text: error.message }
  }
  if (storageError !== null) {
    return { type: 'error', text: `无法保存本局：${storageError.message}` }
  }
  if (notice !== null) {
    return { type: 'info', text: notice }
  }
  return null
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}