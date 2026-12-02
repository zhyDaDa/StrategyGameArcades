import { PLAYER_SEAT_META, type PlayerSeat } from '@/presentation/player-seats/player-seats'
import { UNO_SEATS, type UnoSeat } from './domain/types'

export const UNO_SEAT_INDEX: Record<UnoSeat, number> = {
  p1: 1,
  p2: 2,
  p3: 3,
  p4: 4,
  p5: 5,
  p6: 6,
}

/** 六席位轮换使用统一四色：1–4 各占一色，5–6 回到红 / 蓝。 */
export const UNO_SEAT_PLAYER: Record<UnoSeat, PlayerSeat> = {
  p1: 'red',
  p2: 'blue',
  p3: 'green',
  p4: 'yellow',
  p5: 'red',
  p6: 'blue',
}

/** 未填写姓名时的稳定默认名，不再使用「下方 / 上方」这类桌面方位。 */
export function defaultUnoSeatName(seat: UnoSeat): string {
  return `玩家 ${UNO_SEAT_INDEX[seat]}`
}

export function unoSeatPlayerMeta(seat: UnoSeat) {
  return PLAYER_SEAT_META[UNO_SEAT_PLAYER[seat]]
}

/** 配置里的姓名优先；未填写时使用「玩家 N」，不暴露桌面方位。 */
export function buildUnoSeatNames(
  seats: readonly { readonly id: UnoSeat; readonly name?: string }[],
): Record<UnoSeat, string> {
  const names = {} as Record<UnoSeat, string>
  for (const seat of UNO_SEATS) {
    names[seat] = defaultUnoSeatName(seat)
  }
  for (const seat of seats) {
    const name = seat.name?.trim()
    names[seat.id] = name === undefined || name === '' ? defaultUnoSeatName(seat.id) : name
  }
  return names
}