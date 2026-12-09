import type { Context } from '@deepseek-ai/cordis'
import type { ISessions } from '@deepseek-ai/dsh-api-session-controller/client'
import type { ModelSelection } from '@deepseek-ai/dsh-api-session-controller/types'
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { RemoteResult } from '@deepseek-ai/dsh-typert-protocol'
import type { ComposerModelInjected, SessionModelDirectoryState } from '@/client/slots/composer-model'
import { detectLocale, translate } from '@/client/locale'
import { getPreferences, subscribePreferences } from '@/client/preferences'
import { ComposerModelSeat } from '@/client/slots/composer-model'
import { UnifiedModelSettingsSection } from '@/client/slots/settings-section'

export * from '@/component'

interface ModelDirectoriesLike {
  directoryFor: (sessionId: SessionId) => {
    readonly store: SnapshotStore<SessionModelDirectoryState>
    load: () => Promise<unknown>
    select: (selection: ModelSelection) => Promise<RemoteResult<void>>
  }
}

export const inject = ['slots'] as const

export function apply(ctx: Context): void {
  ctx.slots.inject('settings.section', () =>
    ctx.slots.register(
      {
        name: 'settings.section',
        id: 'unified-model',
        order: 55,
        label: () => translate(detectLocale('auto'), 'settingsSectionLabel'),
      },
      UnifiedModelSettingsSection,
    ))

  ctx.inject(['slots', 'sessions', 'modelDirectories'], (scope: Context) => {
    const models = scope.get('modelDirectories') as ModelDirectoriesLike | undefined
    const sessions = scope.get('sessions') as ISessions | undefined
    if (!models || !sessions)
      return

    let release: (() => void) | null = null

    const sync = (): void => {
      const enabled = getPreferences().takeoverComposer
      if (enabled && release === null) {
        release = scope.slots.inject('conversation.input.model', () =>
          scope.slots.register(
            {
              name: 'conversation.input.model',
              priority: -1,
              inject: (sessionId): ComposerModelInjected => {
                const directory = models.directoryFor(sessionId)
                const available = sessions.subagentAddress(sessionId) === undefined
                return {
                  available,
                  directory: directory.store,
                  load: () => {
                    if (available)
                      void directory.load().catch(() => {})
                  },
                  select: (selection: ModelSelection) => available
                    ? directory.select(selection)
                    : Promise.resolve(undefined),
                }
              },
            },
            ComposerModelSeat,
          ))
      }
      else if (!enabled && release !== null) {
        release()
        release = null
      }
    }

    sync()
    const unsubscribe = subscribePreferences(sync)
    scope.effect(() => () => {
      unsubscribe()
      if (release !== null) {
        release()
        release = null
      }
    })
  })
}
