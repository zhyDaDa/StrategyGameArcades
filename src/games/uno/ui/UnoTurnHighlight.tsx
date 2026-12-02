import { TurnHighlight } from '@/components/game/TurnHighlight/TurnHighlight'

/** 本局所有玩家面板共用；同一时刻只有当前回合的面板渲染它。 */
const UNO_TURN_LAYOUT_ID = 'uno:current-turn'

export function UnoTurnHighlight() {
  return <TurnHighlight layoutId={UNO_TURN_LAYOUT_ID} />
}