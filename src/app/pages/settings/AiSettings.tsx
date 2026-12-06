import { useCallback, useSyncExternalStore } from 'react'
import { AiProfileManager } from '@/components/ai/AiProfileManager'
import { Button } from '@/components/ui/button'
import { credentialStore } from '@/presentation/ai/credential-store'
import {
  clearProfileCredentials,
  type AiProfile,
} from '@/presentation/ai/profiles'
import { SettingsSectionHeader } from './SettingsSectionHeader'

export interface AiSettingsProps {
  readonly onCreate: () => void
  readonly onEdit: (profile: AiProfile) => void
}

/** AI 分类：模型配置列表与本次会话中的凭据。 */
export function AiSettings({ onCreate, onEdit }: AiSettingsProps) {
  const subscribe = useCallback((listener: () => void) => credentialStore.subscribe(listener), [])
  const snapshot = useCallback(() => credentialStore.getSnapshotVersion(), [])
  useSyncExternalStore(subscribe, snapshot, snapshot)

  const credentials = credentialStore.list()
  const remembered = credentials.filter((entry) => entry.remembered).length

  return (
    <div className="flex flex-col gap-10">
      <AiProfileManager onCreate={onCreate} onEdit={onEdit} />

      <section className="flex flex-col gap-4">
        <SettingsSectionHeader
          title="AI 凭据"
          description={`当前有 ${credentials.length} 个凭据在本次会话中，其中 ${remembered} 个选择了记住到本机。`}
        />
        <p className="text-xs text-muted-foreground">
          「记住」会把 Key 明文写入 localStorage，任何同源脚本都能读取；没有任何加密收益。
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={credentials.length === 0}
            onClick={() => {
              if (window.confirm('清空全部 AI 凭据？引用这些凭据的席位将无法行动，直到重新配置。')) {
                credentialStore.clearAll()
                clearProfileCredentials()
              }
            }}
          >
            清空全部 AI 凭据
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          对局配置里只保存凭据 id，不保存 Key。清空后，引用这些凭据的 AI 席位会在行动时报错，
          需要回到该局配置页重新填写。本站没有后端，也不会把 Key 发送到本站服务器。
        </p>
      </section>
    </div>
  )
}