import { useState } from 'react'
import { AiProfileEditor } from '@/components/ai/AiProfileManager'
import { ConfigDeck } from '@/components/game/ConfigDeck/ConfigDeck'
import { emptyProfileDraft, toProfileDraft } from '@/presentation/ai/profile-form'
import type { AiProfileDraft } from '@/presentation/ai/profiles'
import { AiSettings } from './settings/AiSettings'
import { AppearanceSettings } from './settings/AppearanceSettings'
import { SettingsNav } from './settings/SettingsNav'
import { StrategySettings } from './settings/StrategySettings'
import type { SettingsSection } from './settings/settings-sections'

function resolveInitialSection(): SettingsSection {
  if (new URLSearchParams(window.location.search).get('new') === 'profile') {
    return 'ai'
  }
  return window.location.hash === '#ai-profiles' ? 'ai' : 'appearance'
}

/**
 * 站内设置：左侧分类导航 + 右侧内容，复用游戏配置页的二级页结构。
 * AI 模型编辑仍然通过 ConfigDeck 整页翻页，不再叠加浮层。
 */
export function SettingsPage() {
  const [activeSection, setActiveSection] = useState<SettingsSection>(resolveInitialSection)
  const [editing, setEditing] = useState<AiProfileDraft | null>(() =>
    new URLSearchParams(window.location.search).get('new') === 'profile'
      ? emptyProfileDraft()
      : null,
  )

  const header = (
    <header className="flex flex-col gap-3 border-b pb-8">
      <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground">
        SETTINGS / 设置
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">设置</h1>
      <p className="text-sm text-muted-foreground">
        外观偏好只保存在当前浏览器，不会上传到任何服务。
      </p>
    </header>
  )

  const settingsMain = (
    <div className="flex w-full flex-col gap-10 px-2 py-12">
      {header}

      <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-0 lg:self-start">
          <SettingsNav activeSection={activeSection} onChange={setActiveSection} />
        </div>

        <section className="min-w-0">
          {activeSection === 'appearance' ? <AppearanceSettings /> : null}
          {activeSection === 'ai' ? (
            <AiSettings
              onCreate={() => setEditing(emptyProfileDraft())}
              onEdit={(profile) => setEditing(toProfileDraft(profile))}
            />
          ) : null}
          {activeSection === 'strategy' ? <StrategySettings /> : null}
        </section>
      </div>
    </div>
  )

  return (
    <main className="mx-auto flex h-full min-h-0 w-full max-w-5xl flex-1 flex-col px-6">
      <ConfigDeck
        open={editing !== null}
        main={settingsMain}
        panel={
          editing === null ? null : (
            <div className="h-full px-2 py-8">
              <AiProfileEditor
                draft={editing}
                onChange={(next) => setEditing(next)}
                onClose={() => setEditing(null)}
              />
            </div>
          )
        }
      />
    </main>
  )
}