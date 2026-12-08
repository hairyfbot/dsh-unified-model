import type { ReasoningSliderConfig } from '@/utils/slider-config'
import { useSyncExternalStore } from 'react'
import { DEFAULT_SLIDER_CONFIG } from '@/utils/slider-config'

const STORAGE_KEY = 'dsh-unified-model:preferences:v1'

export interface UnifiedModelPreferences {
  readonly takeoverComposer: boolean
  readonly slider: ReasoningSliderConfig
}

const DEFAULT_PREFERENCES: UnifiedModelPreferences = {
  takeoverComposer: false,
  slider: { ...DEFAULT_SLIDER_CONFIG },
}

const listeners = new Set<() => void>()
let cached: UnifiedModelPreferences | null = null

function readStorage(): UnifiedModelPreferences {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined')
    return DEFAULT_PREFERENCES
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw)
      return DEFAULT_PREFERENCES
    const parsed = JSON.parse(raw) as Partial<UnifiedModelPreferences>
    return {
      takeoverComposer: parsed.takeoverComposer === true,
      slider: {
        ...DEFAULT_SLIDER_CONFIG,
        ...(typeof parsed.slider === 'object' && parsed.slider !== null ? parsed.slider : {}),
      },
    }
  }
  catch {
    return DEFAULT_PREFERENCES
  }
}

export function getPreferences(): UnifiedModelPreferences {
  if (cached === null)
    cached = readStorage()
  return cached
}

export function setPreferences(next: UnifiedModelPreferences): void {
  cached = next
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    }
    catch {}
  }
  for (const listener of listeners)
    listener()
}

export function updatePreferences(
  updater: (current: UnifiedModelPreferences) => UnifiedModelPreferences,
): void {
  setPreferences(updater(getPreferences()))
}

export function resetPreferences(): void {
  setPreferences(DEFAULT_PREFERENCES)
}

export function subscribePreferences(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useUnifiedModelPreferences(): UnifiedModelPreferences {
  return useSyncExternalStore(subscribePreferences, getPreferences, () => DEFAULT_PREFERENCES)
}
