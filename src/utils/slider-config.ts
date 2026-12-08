export type ReasoningSliderVariant = 'compact' | 'block' | 'pill'
export type ReasoningSliderDragMode = 'step' | 'smooth'
export type ReasoningSliderThumbShape = 'rounded' | 'circle'
export type ReasoningSliderThumbSize = 'standard' | 'large'
export type ReasoningSliderTicksMode = 'auto' | 'always' | 'ends' | 'off'
export type ReasoningSliderEffect
  = | 'auto'
    | 'none'
    | 'flow'
    | 'gradient'
export type ReasoningSliderTrailLength = 'short' | 'medium' | 'long'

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
  readonly closeOnCommit: boolean
  readonly keyboardDebounceMs: number
}

export const DEFAULT_GRADIENT_COLORS: readonly string[] = ['#4c6ef5', '#9775fa', '#f06595']

const VARIANTS: readonly ReasoningSliderVariant[] = ['compact', 'block', 'pill']
const DRAG_MODES: readonly ReasoningSliderDragMode[] = ['step', 'smooth']
const THUMB_SHAPES: readonly ReasoningSliderThumbShape[] = ['rounded', 'circle']
const THUMB_SIZES: readonly ReasoningSliderThumbSize[] = ['standard', 'large']
const TICKS_MODES: readonly ReasoningSliderTicksMode[] = ['auto', 'always', 'ends', 'off']
const EFFECTS: readonly ReasoningSliderEffect[] = ['auto', 'none', 'flow', 'gradient']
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
    ? (variant === 'pill' ? 'flow' : 'none')
    : rawEffect

  const baseFx = base.effectOptions ?? {}
  const overrideFx = overrides.effectOptions ?? {}
  const gradientColors = (overrideFx.gradientColors ?? baseFx.gradientColors ?? [])
    .map(color => sanitizeColor(color))
    .filter((color): color is string => color !== undefined)
    .slice(0, 6)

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
    closeOnCommit: overrides.closeOnCommit ?? base.closeOnCommit ?? false,
    keyboardDebounceMs,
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
