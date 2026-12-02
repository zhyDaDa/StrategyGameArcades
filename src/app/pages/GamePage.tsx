import { useEffect } from 'react'
import { GAME_VIEWS } from '@/app/game-views/registry'
import { readStoredMatch } from '@/app/match-storage'
import { GAMES } from '@/games/registry'
import { Link, gameConfigPath, useRouter } from '@/routers'

/**
 * 游戏详情页骨架：只负责取路由参数、选定游戏并挂载组合根里的对局视图。
 * 规则、Session 与 Controller 都在 app/game-views 中装配，这里不写业务逻辑。
 * 没有本局配置时直接重定向到配置页，避免「直达 /games/:id 卡住」。
 */
export function GamePage() {
  const { match, phase, navigate } = useRouter()
  const gameId = match?.params.gameId
  const game = gameId === undefined ? undefined : GAMES.find((item) => item.id === gameId)
  const Match = game === undefined ? undefined : GAME_VIEWS[game.id]?.Match
  const needsConfig =
    game !== undefined && Match !== undefined && !readStoredMatch(game.id).ok

  useEffect(() => {
    if (game === undefined || !needsConfig || phase !== 'idle') {
      return
    }
    navigate(gameConfigPath(game.id), { replace: true })
  }, [game, needsConfig, phase, navigate])

  if (game === undefined) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 px-6">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground">GAME / 未知游戏</p>
        <h1 className="text-3xl font-semibold tracking-tight">没有这个游戏</h1>
        <p className="text-sm text-muted-foreground">
          路径 <code className="rounded bg-muted px-1.5 py-0.5 text-xs">/games/{gameId ?? ''}</code>{' '}
          不在游戏注册表中。
        </p>
      </main>
    )
  }

  if (needsConfig) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 px-6">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground">GAME / 未配置</p>
        <h1 className="text-3xl font-semibold tracking-tight">还没有这局游戏的配置</h1>
        <p className="text-sm text-muted-foreground">
          正在前往 {game.name} 的配置页…
        </p>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground">
            STRATEGY GAME ARCADES / 策略游戏集锦
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">{game.name}</h1>
          <p className="text-sm text-muted-foreground">{game.description}</p>
        </div>
        <Link
          to={gameConfigPath(game.id)}
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          重新配置
        </Link>
      </header>

      {Match === undefined ? (
        <section className="flex flex-col gap-2 rounded-xl border border-dashed p-10 text-sm text-muted-foreground">
          <p>{game.name} 的棋盘与对局界面将在后续阶段接入。</p>
        </section>
      ) : (
        <Match />
      )}
    </main>
  )
}