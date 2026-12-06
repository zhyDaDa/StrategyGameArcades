import { Bot, Library, Palette } from 'lucide-react'
import { VerticalNav, type VerticalNavItem } from '@/components/layout/VerticalNav/VerticalNav'
import {
  SETTINGS_SECTIONS,
  SETTINGS_SECTION_META,
  type SettingsSection,
} from './settings-sections'

const SECTION_ICONS = {
  appearance: Palette,
  ai: Bot,
  strategy: Library,
} satisfies Record<SettingsSection, typeof Palette>

export interface SettingsNavProps {
  readonly activeSection: SettingsSection
  readonly onChange: (section: SettingsSection) => void
}

/** 设置页左侧分类导航，视觉与游戏配置页共用 VerticalNav。 */
export function SettingsNav({ activeSection, onChange }: SettingsNavProps) {
  const items: readonly VerticalNavItem[] = SETTINGS_SECTIONS.map((id) => {
    const meta = SETTINGS_SECTION_META[id]
    const Icon = SECTION_ICONS[id]

    return {
      id,
      label: meta.label,
      hint: meta.hint,
      icon: <Icon className="size-4" />,
      activeTextClass: meta.activeTextClass,
      activeLineClass: meta.activeLineClass,
      hoverTextClass: meta.hoverTextClass,
    }
  })

  return (
    <VerticalNav
      ariaLabel="设置分类"
      items={items}
      activeId={activeSection}
      onChange={(id) => onChange(id as SettingsSection)}
    />
  )
}