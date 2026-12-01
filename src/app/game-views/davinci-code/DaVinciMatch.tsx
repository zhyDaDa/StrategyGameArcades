import { useEffect, useMemo, useState } from 'react'
import { buildSeatPlayers } from '@/app/match-players/buildSeatPlayers'
import type { HumanController } from '@/controllers/HumanController'
import type { PlayerId } from '@/core/contracts/player'
import { GameSession } from '@/core/session/GameSession'
import { DaVinciHeuristicController } from '@/games/davinci-code/ai/DaVinciHeuristicController'
import {
  DAVINCI_GUESS_SETTLE_MS,
  DEFAULT_DAVINCI_MATCH_CONFIG,
  DAVINCI_RULES_SUMMARY,
  davinciMatchConfigSchema,
  type DaVinciMatchConfig,
} from '@/games/davinci-code/config/match-config'
import {
  DaVinciCodeGame,
  isDaVinciSeat,
  type DaVinciAction,
  type DaVinciEvent,
  type DaVinciObservation,
  type DaVinciSeat,
  type DaVinciState,
} from '@/games/davinci-code'
import { DaVinciView, type DaVinciViewMessage } from '@/games/davinci-code/ui/DaVinciView'
import { toDaVinciViewModel } from '@/games/davinci-code/ui/davinci-view-model'
import { useGameMatch, type MatchPlayer } from '@/presentation/hooks/useGameMatch'
import { gameConfigPath, useRouter } from '@/routers'
import { readStoredMatch, saveStoredMatch } from '../../match-storage'

type DaVinciSession = GameSession<DaVinciState, DaVinciAction, DaVinciObservation, DaVinciEvent>
type DaVinciHuman = HumanController<DaVinciObservation, DaVinciAction>

const GAME_ID = 'davinci-code'

interface DaVinciMatchBundle {
  readonly game: DaVinciCodeGame
  readonly config: DaVinciMatchConfig
  readonly initialState: DaVinciState
  readonly notice: string | null
}

interface DaVinciSeats {
  readonly players: ReadonlyMap<PlayerId, MatchPlayer<DaVinciObservation, DaVinciAction>>
  readonly humans: ReadonlyMap<DaVinciSeat, DaVinciHuman>
}

export function DaVinciMatch() {
  const { navigate } = useRouter()
  const [bundle] = useState(createBundle)
  const seats = useMemo(() => createSeats(bundle.game, bundle.config), [bundle])
  const session = useMemo<DaVinciSession>(
    () => new GameSession(bundle.game, { initialState: bundle.initialState }),
    [bundle],
  )
  const { snapshot, error, thinkingPlayerId, clearError, retry } = useGameMatch({
    session,
    players: seats.players,
    botDelayMs: (next) =>
      next.lastTransition.events.some((event) => event.type === 'guess.made')
        ? DAVINCI_GUESS_SETTLE_MS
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
  const currentSeat: DaVinciSeat | null =
    snapshot.currentPlayer !== null && isDaVinciSeat(snapshot.currentPlayer)
      ? snapshot.currentPlayer
      : null
  const activeHumanSeat =
    currentSeat !== null && seats.humans.has(currentSeat) ? currentSeat : null
  const thinkingSeat: DaVinciSeat | null =
    thinkingPlayerId !== null && isDaVinciSeat(thinkingPlayerId)
      ? thinkingPlayerId
      : activeHumanSeat === null && currentSeat !== null
        ? currentSeat
        : null

  const vm = toDaVinciViewModel(snapshot.state, viewer)
  const message = pickMessage(error, storageError, notice)

  function submit(action: DaVinciAction) {
    if (viewer === null || activeHumanSeat !== viewer || snapshot.result !== null) {
      return
    }
    const human = seats.humans.get(viewer)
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
    <DaVinciView
      vm={vm}
      version={snapshot.version}
      thinkingSeat={thinkingSeat}
      message={message}
      onDismissMessage={dismissMessage}
      onRetry={error !== null ? retry : undefined}
      onDraw={(color) => submit({ type: 'draw', color })}
      onPlace={(index) => submit({ type: 'placePending', index })}
      onPositionJoker={(tileId, index) => submit({ type: 'positionJoker', tileId, index })}
      onSetupReady={() => submit({ type: 'setupReady' })}
      onGuess={(targetTileId, guess) => submit({ type: 'guess', targetTileId, guess })}
      onStopGuessing={() => submit({ type: 'stopGuessing' })}
      onRestart={handleRestart}
      onBackToConfig={() => navigate(gameConfigPath(GAME_ID))}
    />
  )
}

function createBundle(): DaVinciMatchBundle {
  const game = new DaVinciCodeGame()
  const fallback = (notice: string | null): DaVinciMatchBundle => ({
    game,
    config: DEFAULT_DAVINCI_MATCH_CONFIG,
    initialState: game.createInitialState(),
    notice,
  })

  const stored = readStoredMatch(GAME_ID)
  if (!stored.ok) {
    if (stored.reason === 'invalid') {
      return fallback('本局快照无法读取，已使用默认配置重新开局。')
    }
    return fallback(null)
  }

  const parsedConfig = davinciMatchConfigSchema.safeParse(stored.match.config)
  if (!parsedConfig.success) {
    return fallback('本局配置无法识别，已使用默认配置重新开局。')
  }

  try {
    return {
      game,
      config: parsedConfig.data,
      initialState: game.restore(stored.match.save),
      notice: null,
    }
  } catch (error) {
    console.error('[davinci-code] 存档恢复失败', error)
    return fallback('本局存档与当前规则版本不兼容，已重新开局。')
  }
}

function createSeats(game: DaVinciCodeGame, config: DaVinciMatchConfig): DaVinciSeats {
  const built = buildSeatPlayers(config, {
    gameId: GAME_ID,
    gameName: '达芬奇密码',
    rulesSummary: DAVINCI_RULES_SUMMARY,
    parseAction: (raw) => game.parseAction(raw),
    createAlgorithm: (id) => new DaVinciHeuristicController(id),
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
): DaVinciViewMessage | null {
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