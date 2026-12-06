export const SETTINGS_SECTIONS = ['appearance', 'ai', 'strategy'] as const

export type SettingsSection = (typeof SETTINGS_SECTIONS)[number]

export interface SettingsSectionMeta {
  readonly id: SettingsSection
  readonly label: string
  readonly hint: string
  readonly activeTextClass: string
  readonly activeLineClass: string
  readonly hoverTextClass: string
}

/** 设置分类的唯一来源：导航、页面标题与配色都从这里取。 */
export const SETTINGS_SECTION_META: Record<SettingsSection, SettingsSectionMeta> = {
  appearance: {
    id: 'appearance',
    label: '外观',
    hint: '主题 / 卡牌',
    activeTextClass: 'text-primary',
    activeLineClass: 'bg-primary',
    hoverTextClass: 'group-hover/item:text-primary',
  },
  ai: {
    id: 'ai',
    label: 'AI 配置',
    hint: '模型与凭据',
    activeTextClass: 'text-[var(--color-blue)]',
    activeLineClass: 'bg-[var(--color-blue)]',
    hoverTextClass: 'group-hover/item:text-[var(--color-blue)]',
  },
  strategy: {
    id: 'strategy',
    label: '策略库',
    hint: '本地 JavaScript',
    activeTextClass: 'text-[var(--color-green)]',
    activeLineClass: 'bg-[var(--color-green)]',
    hoverTextClass: 'group-hover/item:text-[var(--color-green)]',
  },
}