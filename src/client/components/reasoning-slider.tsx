import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode, RefObject } from 'react'
import type { ResolvedReasoningSliderConfig } from '@/utils/slider-config'
import { useEffect, useRef, useState } from 'react'
import { createPixelFlow, readCssRgb } from '@/client/components/pixel-flow'
import {
  DEFAULT_GRADIENT_COLORS,
  indexForRatio,
  ratioForIndex,
  shouldShowTickLabel,
} from '@/utils/slider-config'

function PixelFlowCanvas({
  trackRef,
  cell,
  power,
  speed,
}: {
  readonly trackRef: RefObject<HTMLDivElement | null>
  readonly cell: number
  readonly power: number
  readonly speed: number
}): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const liveRef = useRef({ power, speed })
  liveRef.current = { power, speed }

  // keep:effect Drive the Canvas 2D domain-warped pixel flow field while active.
  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null)
      return undefined
    const reduced = typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const field = createPixelFlow(canvas, {
      cell,
      color: () => readCssRgb(canvas, ['--dsh-um-effect']) ?? [255, 255, 255],
      span: () => trackRef.current?.getBoundingClientRect().width ?? 0,
      power: () => liveRef.current.power,
      speed: () => liveRef.current.speed,
      reduced: () => reduced,
    })
    return () => {
      field?.dispose()
    }
  }, [trackRef, cell])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="dsh-um-pixel-flow pointer-events-none absolute top-0 left-0 block rounded-[inherit]"
    />
  )
}

/** Discrete option item rendered on `<ReasoningSlider />`. */
export interface ReasoningSliderOption {
  /** Stable React key for the effort stop. */
  readonly key: string
  /** Effort identifier passed to `onCommit` (`undefined` for provider default). */
  readonly effort: string | undefined
  /** Human-readable tick and header label. */
  readonly label: string
}

/** Inline discrete slider for selecting a model's reasoning effort level. */
export function ReasoningSlider({
  label,
  options,
  value,
  disabled = false,
  config,
  onCommit,
}: {
  label: string
  options: readonly ReasoningSliderOption[]
  value: string | undefined
  disabled?: boolean
  config: ResolvedReasoningSliderConfig
  onCommit: (effort: string | undefined) => void
}): ReactNode {
  const count = options.length
  const committedIndex = Math.max(0, options.findIndex(option => option.effort === value))

  const [dragging, setDragging] = useState(false)
  const [dragRatio, setDragRatio] = useState<number | null>(null)
  const [pendingIndex, setPendingIndex] = useState<number | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragRatioRef = useRef<number | null>(null)

  // keep:effect Clear pending keyboard commit timer on unmount.
  useEffect(() => () => {
    if (debounceTimer.current !== null)
      clearTimeout(debounceTimer.current)
  }, [])

  // keep:effect Clear local pending index once committed value catches up.
  useEffect(() => {
    setPendingIndex(null)
  }, [committedIndex])

  if (count === 0)
    return null

  const activeIndex = dragging
    ? (config.dragMode === 'step' && dragRatio !== null ? indexForRatio(dragRatio, count) : committedIndex)
    : (pendingIndex ?? committedIndex)

  const visualRatio = dragging && dragRatio !== null
    ? (config.dragMode === 'smooth' ? dragRatio : ratioForIndex(indexForRatio(dragRatio, count), count))
    : ratioForIndex(activeIndex, count)

  const displayOption = options[activeIndex] ?? options[committedIndex] ?? options[0]!

  const isMaxLevel = activeIndex === count - 1 && count > 1
  const effectActive = config.effect !== 'none'
    && (!config.effectOptions.maxOnly || isMaxLevel)
    && visualRatio > 0

  const speedDuration = (baseSeconds: number): string => `${(baseSeconds / config.effectOptions.speed).toFixed(2)}s`

  const gradientStops = config.effectOptions.gradientColors.length >= 2
    ? config.effectOptions.gradientColors
    : DEFAULT_GRADIENT_COLORS

  const trailTransition = dragging && config.dragMode === 'smooth'
    ? 'none'
    : config.effectOptions.trail
      ? (config.effectOptions.trailLength === 'long'
          ? '320ms cubic-bezier(0.22, 1, 0.36, 1)'
          : config.effectOptions.trailLength === 'short'
            ? '110ms ease-out'
            : '200ms cubic-bezier(0.22, 1, 0.36, 1)')
      : 'none'

  const styleVars = {
    '--dsh-um-track': 'var(--dsw-alias-border-l2)',
    '--dsh-um-fill': 'var(--dsw-alias-state-business-primary)',
    '--dsh-um-thumb': 'var(--dsw-alias-bg-layer-1)',
    '--dsh-um-thumb-border': 'var(--dsw-alias-border-l4)',
    '--dsh-um-tick': 'var(--dsw-alias-label-tertiary)',
    '--dsh-um-effect': 'rgba(255, 255, 255, 0.65)',
    '--dsh-um-fx-duration': speedDuration(
      config.effect === 'gradient' ? 3 : 2.2,
    ),
  } as CSSProperties

  const commitIndex = (nextIndex: number): void => {
    const clamped = Math.min(count - 1, Math.max(0, nextIndex))
    const option = options[clamped]
    if (option === undefined)
      return
    setPendingIndex(clamped)
    if (option.effort !== value)
      onCommit(option.effort)
  }

  const scheduleKeyboardCommit = (nextIndex: number): void => {
    const clamped = Math.min(count - 1, Math.max(0, nextIndex))
    setPendingIndex(clamped)
    if (debounceTimer.current !== null)
      clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      debounceTimer.current = null
      commitIndex(clamped)
    }, config.keyboardDebounceMs)
  }

  const ratioFromClientX = (clientX: number): number => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0)
      return ratioForIndex(committedIndex, count)
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (disabled || event.button !== 0)
      return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus()
    const nextRatio = ratioFromClientX(event.clientX)
    dragRatioRef.current = nextRatio
    setDragging(true)
    setDragRatio(nextRatio)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (!dragging || disabled)
      return
    const nextRatio = ratioFromClientX(event.clientX)
    dragRatioRef.current = nextRatio
    setDragRatio(nextRatio)
  }

  const finishDrag = (commit: boolean): void => {
    if (!dragging)
      return
    const finalRatio = dragRatioRef.current
    dragRatioRef.current = null
    setDragging(false)
    setDragRatio(null)
    if (commit && finalRatio !== null)
      commitIndex(indexForRatio(finalRatio, count))
  }

  const onSliderKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (disabled)
      return
    const current = pendingIndex ?? committedIndex
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'PageUp')
      next = Math.min(count - 1, current + 1)
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown' || event.key === 'PageDown')
      next = Math.max(0, current - 1)
    else if (event.key === 'Home')
      next = 0
    else if (event.key === 'End')
      next = count - 1
    if (next === null)
      return
    event.preventDefault()
    event.stopPropagation()
    scheduleKeyboardCommit(next)
  }

  const trackHeightClass = config.variant === 'block'
    ? 'h-6 rounded-[6px]'
    : config.variant === 'pill'
      ? 'h-6 rounded-full'
      : 'h-1.5 rounded-full'

  const thumbSizePx = config.variant === 'block'
    ? (config.thumbSize === 'large' ? 14 : 10)
    : config.variant === 'pill'
      ? (config.thumbSize === 'large' ? 20 : 18)
      : (config.thumbSize === 'large' ? 18 : 14)

  const thumbRadiusClass = config.thumbShape === 'rounded'
    ? 'rounded-[4px]'
    : 'rounded-full'

  const fillStyle: CSSProperties = {
    width: `${(visualRatio * 100).toFixed(2)}%`,
    background: effectActive && config.effect === 'gradient'
      ? `linear-gradient(90deg, ${gradientStops.join(', ')})`
      : 'var(--dsh-um-fill)',
    transition: trailTransition === 'none' ? 'none' : `width ${trailTransition}`,
  }

  const thumbStyle: CSSProperties = {
    left: `${(visualRatio * 100).toFixed(2)}%`,
    width: `${thumbSizePx}px`,
    height: config.variant === 'block' ? '18px' : `${thumbSizePx}px`,
    background: 'var(--dsh-um-thumb)',
    borderColor: 'var(--dsh-um-thumb-border)',
    transition: trailTransition === 'none' ? 'none' : `left ${trailTransition}`,
  }

  const usePixelFlow = effectActive && config.effect === 'flow'
  const pixelFlowCell = config.variant === 'compact' ? 3 : 4

  return (
    <div
      className="flex flex-col gap-1.5 px-2 pt-1.5 pb-2 select-none"
      style={styleVars}
      onMouseDown={(event) => {
        event.stopPropagation()
      }}
    >
      <div className="flex items-baseline justify-between gap-2 text-[13px] leading-5">
        <span className="flex-none text-(--dsw-alias-label-primary)">{label}</span>
        <span className="min-w-0 truncate text-right text-xs font-medium text-(--dsw-alias-label-tertiary) tabular-nums">
          {displayOption.label}
        </span>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, count - 1)}
        aria-valuenow={activeIndex}
        aria-valuetext={displayOption.label}
        aria-disabled={disabled}
        className="relative flex h-6 cursor-pointer items-center outline-none focus-visible:rounded-[var(--dsw-radius-md)] focus-visible:ring-2 focus-visible:ring-(--dsw-alias-state-business-primary) aria-[disabled=true]:cursor-default aria-[disabled=true]:opacity-50"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => { finishDrag(true) }}
        onPointerCancel={() => { finishDrag(false) }}
        onKeyDown={onSliderKeyDown}
      >
        <div
          className={`relative w-full overflow-hidden ${trackHeightClass}`}
          style={{ background: 'var(--dsh-um-track)' }}
        >
          <div
            className={`relative h-full overflow-hidden ${effectActive && config.effect === 'gradient' ? `dsh-um-fx-gradient${config.effectOptions.gradientReverse ? ' dsh-um-fx-gradient-reverse' : ''}` : ''}`}
            style={fillStyle}
          >
            {usePixelFlow && (
              <PixelFlowCanvas
                trackRef={trackRef}
                cell={pixelFlowCell}
                power={visualRatio}
                speed={config.effectOptions.speed}
              />
            )}
          </div>
          {count > 1 && options.map((option, index) => {
            const left = `${(ratioForIndex(index, count) * 100).toFixed(2)}%`
            const passed = index <= activeIndex
            return (
              <span
                key={option.key}
                className="pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-150"
                style={{
                  left,
                  background: passed ? 'rgba(255, 255, 255, 0.72)' : 'var(--dsh-um-tick)',
                  opacity: index === 0 || index === count - 1 ? 0 : 0.75,
                }}
              />
            )
          })}
        </div>

        <span
          className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 border border-solid shadow-xs ${thumbRadiusClass}`}
          style={thumbStyle}
        />
      </div>

      {config.ticks !== 'off' && count > 1 && (
        <div className="flex items-center justify-between gap-1 text-[10px] leading-3.5">
          {options.map((option, index) => {
            const visible = shouldShowTickLabel(config.ticks, index, count, activeIndex)
            const active = index === activeIndex
            return (
              <button
                key={option.key}
                type="button"
                tabIndex={-1}
                disabled={disabled}
                className={`min-w-0 cursor-pointer truncate border-0 bg-transparent p-0 text-[10px] leading-3.5 outline-none transition-colors disabled:cursor-default ${visible ? 'opacity-100' : 'pointer-events-none opacity-0'} ${active ? 'font-medium text-(--dsw-alias-label-primary)' : 'text-(--dsw-alias-label-tertiary) hover:text-(--dsw-alias-label-secondary)'}`}
                onClick={(event) => {
                  event.stopPropagation()
                  if (!disabled)
                    commitIndex(index)
                }}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
