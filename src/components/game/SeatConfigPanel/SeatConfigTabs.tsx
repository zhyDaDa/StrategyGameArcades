import { VerticalNav, type VerticalNavItem } from '@/components/layout/VerticalNav/VerticalNav'
import { SEAT_ACCENT_CLASS, SEAT_KIND_META } from '@/presentation/match-setup/seat-kinds'
import { SEAT_TYPES, type SeatType } from '@/presentation/match-setup/types'
import { SeatKindIcon } from '../SeatKindIcon/SeatKindIcon'

export interface SeatConfigTabsProps {
  readonly activeType: SeatType
  readonly onChange: (type: SeatType) => void
}

/** 席位配置页的纵向接入方式标签；视觉与设置页共用 VerticalNav。 */
export function SeatConfigTabs({ activeType, onChange }: SeatConfigTabsProps) {
  const items: readonly VerticalNavItem[] = SEAT_TYPES.map((type) => {
    const meta = SEAT_KIND_META[type]
    const accent = SEAT_ACCENT_CLASS[meta.accent]

    return {
      id: type,
      label: meta.label,
      hint: meta.hint,
      icon: <SeatKindIcon type={type} className="size-4" />,
      activeTextClass: accent.text,
      activeLineClass: accent.dot,
      hoverTextClass: accent.hoverText,
    }
  })

  return (
    <VerticalNav
      ariaLabel="接入方式"
      items={items}
      activeId={activeType}
      onChange={(id) => onChange(id as SeatType)}
    />
  )
}