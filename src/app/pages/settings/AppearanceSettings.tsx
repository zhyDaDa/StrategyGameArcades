import { Button } from '@/components/ui/button'
import { THEME_MODES, useTheme, type ThemeMode } from '@/presentation/theme'
import { CardHoverSetting } from './CardHoverSetting'
import { SettingsSectionHeader } from './SettingsSectionHeader'

const THEME_LABELS: Record<ThemeMode, string> = {
  light: '浅色',
  dark: '深色',
}

export function AppearanceSettings() {
  const { mode, setTheme } = useTheme()

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <SettingsSectionHeader title="主题" description="全站统一配色，可随时切换。" />
        <div className="flex gap-2">
          {THEME_MODES.map((value) => (
            <Button
              key={value}
              variant={mode === value ? 'default' : 'outline'}
              aria-pressed={mode === value}
              onClick={() => setTheme(value)}
            >
              {THEME_LABELS[value]}
            </Button>
          ))}
        </div>
      </section>

      <CardHoverSetting />
    </div>
  )
}