import type { ModelSelection } from '@deepseek-ai/dsh-api-session-controller/types'
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { RemoteResult } from '@deepseek-ai/dsh-typert-protocol'
import type { ReactNode } from 'react'
import type { ModelCatalogLike } from '@/client/host-model'
import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { ModelSelect } from '@/client/components/model-select'
import { useUnifiedModelPreferences } from '@/client/preferences'

export interface SessionModelDirectoryState {
  readonly current: ModelSelection | null
  readonly groups: ModelCatalogLike['groups']
  readonly failures: ModelCatalogLike['failures']
  readonly status: 'idle' | 'loading' | 'ready' | 'selecting' | 'error'
  readonly pending: ModelSelection | null
  readonly error: string | null
}

export interface ComposerModelInjected {
  readonly available: boolean
  readonly directory: SnapshotStore<SessionModelDirectoryState>
  readonly load: () => void
  readonly select: (selection: ModelSelection) => Promise<RemoteResult<void> | undefined>
}

export type ComposerModelProps = ComposerModelInjected & Pick<PropsRuntime<'conversation.input.model'>, 'locked'>

export function ComposerModelSeat({
  locked,
  available,
  directory,
  load,
  select,
}: ComposerModelProps): ReactNode {
  const state = useSyncExternalStore(
    fn => directory.subscribe(fn),
    () => directory.getSnapshot(),
  )
  const preferences = useUnifiedModelPreferences()

  // keep:effect Trigger initial session model catalog load when the composer seat mounts.
  useEffect(() => {
    if (available && state.status === 'idle')
      load()
  }, [available, state.status, load])

  const catalog = useMemo<ModelCatalogLike>(() => ({
    groups: state.groups,
    failures: state.failures,
  }), [state.groups, state.failures])

  if (!available)
    return null

  return (
    <ModelSelect
      catalog={catalog}
      value={state.current}
      pending={state.pending}
      disabled={locked}
      loading={state.status === 'loading'}
      error={state.error}
      onReload={load}
      triggerVariant="composer"
      showLabels
      showRatio
      reasoningSlider={preferences.slider}
      onSelect={async (selection) => {
        const result = await select(selection)
        return result?.ok === true
      }}
    />
  )
}
