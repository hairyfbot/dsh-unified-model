export type ReasoningSliderVariant = 'compact' | 'block' | 'pill'
export type ReasoningSliderDragMode = 'step' | 'smooth'
export type ReasoningSliderThumbShape = 'rounded' | 'circle'
export type ReasoningSliderThumbSize = 'standard' | 'large'
export type ReasoningSliderTicksMode = 'auto' | 'always' | 'ends' | 'off'
export type ReasoningSliderEffect
  = | 'auto'
    | 'none'
    | 'flow'
    | 'particles'
    | 'heartbeat'
    | 'matrix'
    | 'gradient'
export type ReasoningSliderPaletteId = 'auto' | 'mist' | 'frost' | 'rose' | 'violet'
export type ReasoningSliderTrailLength = 'short' | 'medium' | 'long'

export interface ReasoningSliderPaletteColors {
  readonly track?: string
  readonly fill?: string
  readonly accent?: string
  readonly thumb?: string
  readonly thumbBorder?: string
  readonly tick?: string
  readonly text?: string
  readonly effect?: string
}

export interface ReasoningSliderEffectOptions {
  readonly maxOnly?: boolean
  readonly speed?: number
  readonly trail?: boolean
  readonly trailLength?: ReasoningSliderTrailLength
  readonly gradientColors?: readonly string[]
  readonly gradientReverse?: boolean
}

export interface ReasoningSliderConfig {
  readonly enabled?: boolean
  readonly variant?: ReasoningSliderVariant
  readonly dragMode?: ReasoningSliderDragMode
  readonly thumbShape?: ReasoningSliderThumbShape
  readonly thumbSize?: ReasoningSliderThumbSize
  readonly ticks?: boolean | ReasoningSliderTicksMode
  readonly effect?: ReasoningSliderEffect
  readonly effectOptions?: ReasoningSliderEffectOptions
  readonly palette?: ReasoningSliderPaletteId | ReasoningSliderPaletteColors
  readonly closeOnCommit?: boolean
  readonly keyboardDebounceMs?: number
}

export interface ResolvedReasoningSliderConfig {
  readonly enabled: boolean
  readonly variant: ReasoningSliderVariant
  readonly dragMode: ReasoningSliderDragMode
  readonly thumbShape: ReasoningSliderThumbShape
  readonly thumbSize: ReasoningSliderThumbSize
  readonly ticks: ReasoningSliderTicksMode
  readonly effect: Exclude<ReasoningSliderEffect, 'auto'>
  readonly rawEffect: ReasoningSliderEffect
  readonly effectOptions: {
    readonly maxOnly: boolean
    readonly speed: number
    readonly trail: boolean
    readonly trailLength: ReasoningSliderTrailLength
    readonly gradientColors: readonly string[]
    readonly gradientReverse: boolean
  }
  readonly paletteId: ReasoningSliderPaletteId
  readonly customColors: ReasoningSliderPaletteColors
  readonly closeOnCommit: boolean
  readonly keyboardDebounceMs: number
}

export interface BuiltinPaletteDefinition {
  readonly id: Exclude<ReasoningSliderPaletteId, 'auto'>
  readonly labelZh: string
  readonly labelEn: string
  readonly light: Required<ReasoningSliderPaletteColors>
  readonly dark: Required<ReasoningSliderPaletteColors>
}

export const BUILTIN_SLIDER_PALETTES: readonly BuiltinPaletteDefinition[] = [
  {
    id: 'mist',
    labelZh: '昼雾 · 靛夜',
    labelEn: 'Mist & Indigo',
    light: {
      track: '#e4e8f2',
      fill: '#4c6ef5',
      accent: '#3b5bdb',
      thumb: '#ffffff',
      thumbBorder: 'rgba(59, 91, 219, 0.45)',
      tick: 'rgba(59, 91, 219, 0.35)',
      text: '#3b5bdb',
      effect: 'rgba(92, 124, 250, 0.72)',
    },
    dark: {
      track: '#252b3b',
      fill: '#748ffc',
      accent: '#91a7ff',
      thumb: '#eef2ff',
      thumbBorder: 'rgba(145, 167, 255, 0.55)',
      tick: 'rgba(145, 167, 255, 0.4)',
      text: '#bac8ff',
      effect: 'rgba(145, 167, 255, 0.85)',
    },
  },
  {
    id: 'frost',
    labelZh: '冷晨',
    labelEn: 'Cold Dawn',
    light: {
      track: '#e2eff2',
      fill: '#0ca678',
      accent: '#099268',
      thumb: '#ffffff',
      thumbBorder: 'rgba(12, 166, 120, 0.45)',
      tick: 'rgba(12, 166, 120, 0.35)',
      text: '#087f5b',
      effect: 'rgba(32, 201, 151, 0.72)',
    },
    dark: {
      track: '#1b2e2c',
      fill: '#38d9a9',
      accent: '#63e6be',
      thumb: '#e6fcf5',
      thumbBorder: 'rgba(99, 230, 190, 0.5)',
      tick: 'rgba(99, 230, 190, 0.38)',
      text: '#96f2d7',
      effect: 'rgba(99, 230, 190, 0.85)',
    },
  },
  {
    id: 'rose',
    labelZh: '暮玫瑰',
    labelEn: 'Dusk Rose',
    light: {
      track: '#f5e4ea',
      fill: '#e64980',
      accent: '#d6336c',
      thumb: '#ffffff',
      thumbBorder: 'rgba(214, 51, 108, 0.45)',
      tick: 'rgba(214, 51, 108, 0.34)',
      text: '#c2255c',
      effect: 'rgba(240, 101, 149, 0.76)',
    },
    dark: {
      track: '#352029',
      fill: '#f783ac',
      accent: '#faa2c1',
      thumb: '#fff0f6',
      thumbBorder: 'rgba(250, 162, 193, 0.5)',
      tick: 'rgba(250, 162, 193, 0.4)',
      text: '#fcc2d7',
      effect: 'rgba(250, 162, 193, 0.86)',
    },
  },
  {
    id: 'violet',
    labelZh: '暮紫',
    labelEn: 'Twilight Violet',
    light: {
      track: '#ece5f7',
      fill: '#7950f2',
      accent: '#6741d9',
      thumb: '#ffffff',
      thumbBorder: 'rgba(103, 65, 217, 0.45)',
      tick: 'rgba(103, 65, 217, 0.35)',
      text: '#5f3dc4',
      effect: 'rgba(151, 117, 250, 0.78)',
    },
    dark: {
      track: '#292138',
      fill: '#9775fa',
      accent: '#b197fc',
      thumb: '#f3f0ff',
      thumbBorder: 'rgba(177, 151, 252, 0.52)',
      tick: 'rgba(177, 151, 252, 0.4)',
      text: '#d0bfff',
      effect: 'rgba(177, 151, 252, 0.86)',
    },
  },
]

export const DEFAULT_GRADIENT_COLORS: readonly string[] = ['#4c6ef5', '#9775fa', '#f06595']

const VARIANTS: readonly ReasoningSliderVariant[] = ['compact', 'block', 'pill']
const DRAG_MODES: readonly ReasoningSliderDragMode[] = ['step', 'smooth']
const THUMB_SHAPES: readonly ReasoningSliderThumbShape[] = ['rounded', 'circle']
const THUMB_SIZES: readonly ReasoningSliderThumbSize[] = ['standard', 'large']
const TICKS_MODES: readonly ReasoningSliderTicksMode[] = ['auto', 'always', 'ends', 'off']
const EFFECTS: readonly ReasoningSliderEffect[] = ['auto', 'none', 'flow', 'particles', 'heartbeat', 'matrix', 'gradient']
const PALETTE_IDS: readonly ReasoningSliderPaletteId[] = ['auto', 'mist', 'frost', 'rose', 'violet']
const TRAIL_LENGTHS: readonly ReasoningSliderTrailLength[] = ['short', 'medium', 'long']

export const DEFAULT_SLIDER_CONFIG: ReasoningSliderConfig = {
  enabled: false,
  variant: 'compact',
  dragMode: 'step',
  thumbShape: 'circle',
  thumbSize: 'standard',
  ticks: 'auto',
  effect: 'auto',
  effectOptions: {
    maxOnly: false,
    speed: 1,
    trail: true,
    trailLength: 'medium',
    gradientColors: [],
    gradientReverse: false,
  },
  palette: 'auto',
  closeOnCommit: false,
  keyboardDebounceMs: 200,
}

function pickOne<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : fallback
}

function normalizeTicks(value: boolean | ReasoningSliderTicksMode | undefined, fallback: ReasoningSliderTicksMode): ReasoningSliderTicksMode {
  if (value === true)
    return 'always'
  if (value === false)
    return 'off'
  return pickOne(value, TICKS_MODES, fallback)
}

function clampSpeed(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value))
    return 1
  return Math.min(3, Math.max(0.25, value))
}

function sanitizeColor(value: unknown): string | undefined {
  if (typeof value !== 'string')
    return undefined
  const trimmed = value.trim()
  if (trimmed === '' || trimmed.length > 64 || /[;{}()<>]/.test(trimmed.replace(/rgba?\([^)]+\)|hsla?\([^)]+\)|var\([^)]+\)/gu, '')))
    return undefined
  return trimmed
}

function normalizeColors(input: ReasoningSliderPaletteColors | undefined): ReasoningSliderPaletteColors {
  if (input === undefined)
    return {}
  const out: Record<string, string> = {}
  for (const key of ['track', 'fill', 'accent', 'thumb', 'thumbBorder', 'tick', 'text', 'effect'] as const) {
    const clean = sanitizeColor(input[key])
    if (clean !== undefined)
      out[key] = clean
  }
  return out
}

export function resolveSliderConfig(
  input: boolean | ReasoningSliderConfig | undefined,
  base: ReasoningSliderConfig = DEFAULT_SLIDER_CONFIG,
): ResolvedReasoningSliderConfig {
  const enabled = typeof input === 'boolean'
    ? input
    : input?.enabled ?? (input !== undefined ? true : Boolean(base.enabled))
  const overrides: ReasoningSliderConfig = typeof input === 'object' && input !== null ? input : {}

  const variant = pickOne(overrides.variant ?? base.variant, VARIANTS, 'compact')
  const dragMode = pickOne(overrides.dragMode ?? base.dragMode, DRAG_MODES, 'step')
  const thumbShape = pickOne(overrides.thumbShape ?? base.thumbShape, THUMB_SHAPES, 'circle')
  const thumbSize = pickOne(overrides.thumbSize ?? base.thumbSize, THUMB_SIZES, 'standard')
  const baseTicks = normalizeTicks(base.ticks, 'auto')
  const ticks = normalizeTicks(overrides.ticks, baseTicks)
  const rawEffect = pickOne(overrides.effect ?? base.effect, EFFECTS, 'auto')
  const effect: Exclude<ReasoningSliderEffect, 'auto'> = rawEffect === 'auto'
    ? (variant === 'pill' ? 'particles' : 'none')
    : rawEffect

  const baseFx = base.effectOptions ?? {}
  const overrideFx = overrides.effectOptions ?? {}
  const gradientColors = (overrideFx.gradientColors ?? baseFx.gradientColors ?? [])
    .map(color => sanitizeColor(color))
    .filter((color): color is string => color !== undefined)
    .slice(0, 6)

  const paletteSource = overrides.palette ?? base.palette ?? 'auto'
  const paletteId: ReasoningSliderPaletteId = typeof paletteSource === 'string'
    ? pickOne(paletteSource, PALETTE_IDS, 'auto')
    : 'auto'
  const customColors = typeof paletteSource === 'object' && paletteSource !== null
    ? normalizeColors(paletteSource)
    : {}

  const rawDebounce = overrides.keyboardDebounceMs ?? base.keyboardDebounceMs ?? 200
  const keyboardDebounceMs = typeof rawDebounce === 'number' && Number.isFinite(rawDebounce) && rawDebounce >= 0
    ? Math.min(2000, Math.round(rawDebounce))
    : 200

  return {
    enabled,
    variant,
    dragMode,
    thumbShape,
    thumbSize,
    ticks,
    effect,
    rawEffect,
    effectOptions: {
      maxOnly: overrideFx.maxOnly ?? baseFx.maxOnly ?? false,
      speed: clampSpeed(overrideFx.speed ?? baseFx.speed ?? 1),
      trail: overrideFx.trail ?? baseFx.trail ?? true,
      trailLength: pickOne(overrideFx.trailLength ?? baseFx.trailLength, TRAIL_LENGTHS, 'medium'),
      gradientColors,
      gradientReverse: overrideFx.gradientReverse ?? baseFx.gradientReverse ?? false,
    },
    paletteId,
    customColors,
    closeOnCommit: overrides.closeOnCommit ?? base.closeOnCommit ?? false,
    keyboardDebounceMs,
  }
}

export function resolveSliderPaletteColors(
  config: Pick<ResolvedReasoningSliderConfig, 'paletteId' | 'customColors'>,
  dark: boolean,
): ReasoningSliderPaletteColors {
  const builtin = config.paletteId === 'auto'
    ? undefined
    : BUILTIN_SLIDER_PALETTES.find(item => item.id === config.paletteId)
  const preset = builtin ? (dark ? builtin.dark : builtin.light) : {}
  return {
    ...preset,
    ...config.customColors,
  }
}

export function ratioForIndex(index: number, count: number): number {
  if (count <= 1)
    return 0
  const clamped = Math.min(count - 1, Math.max(0, index))
  return clamped / (count - 1)
}

export function indexForRatio(ratio: number, count: number): number {
  if (count <= 1)
    return 0
  const clamped = Math.min(1, Math.max(0, ratio))
  return Math.round(clamped * (count - 1))
}

export function shouldShowTickLabel(
  mode: ReasoningSliderTicksMode,
  index: number,
  count: number,
  activeIndex: number,
): boolean {
  if (mode === 'off')
    return false
  if (mode === 'always')
    return true
  if (mode === 'ends')
    return index === 0 || index === count - 1
  if (count <= 4)
    return true
  return index === 0 || index === count - 1 || index === activeIndex
}
