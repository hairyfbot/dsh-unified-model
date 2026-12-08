import { describe, expect, it } from 'vitest'
import {
  indexForRatio,
  ratioForIndex,
  resolveSliderConfig,
  shouldShowTickLabel,
} from '@/utils/slider-config'

describe('resolveSliderConfig', () => {
  it('defaults to disabled compact stepped slider and resolves auto effect by variant', () => {
    const off = resolveSliderConfig(undefined)
    expect(off.enabled).toBe(false)
    expect(off.variant).toBe('compact')
    expect(off.dragMode).toBe('step')
    expect(off.effect).toBe('none')
    expect(off.effectOptions.maxOnly).toBe(true)

    const pill = resolveSliderConfig({ variant: 'pill' })
    expect(pill.enabled).toBe(true)
    expect(pill.variant).toBe('pill')
    expect(pill.effect).toBe('flow')
    expect(pill.effectOptions.maxOnly).toBe(true)
  })

  it('lets component overrides take precedence over global base config and clamps numeric bounds', () => {
    const resolved = resolveSliderConfig(
      {
        variant: 'block',
        dragMode: 'smooth',
        thumbShape: 'rounded',
        thumbSize: 'large',
        ticks: false,
        effect: 'gradient',
        effectOptions: {
          maxOnly: false,
          speed: 99,
          trail: false,
          gradientColors: ['#111111', '#222222', 'bad;color'],
          gradientReverse: true,
        },
        closeOnCommit: true,
        keyboardDebounceMs: 350,
      },
      {
        enabled: true,
        variant: 'compact',
      },
    )

    expect(resolved.enabled).toBe(true)
    expect(resolved.variant).toBe('block')
    expect(resolved.dragMode).toBe('smooth')
    expect(resolved.thumbShape).toBe('rounded')
    expect(resolved.thumbSize).toBe('large')
    expect(resolved.ticks).toBe('off')
    expect(resolved.effect).toBe('gradient')
    expect(resolved.effectOptions.maxOnly).toBe(false)
    expect(resolved.effectOptions.speed).toBe(3)
    expect(resolved.effectOptions.trail).toBe(false)
    expect(resolved.effectOptions.gradientColors).toEqual(['#111111', '#222222'])
    expect(resolved.effectOptions.gradientReverse).toBe(true)
    expect(resolved.closeOnCommit).toBe(true)
    expect(resolved.keyboardDebounceMs).toBe(350)
  })
})

describe('slider geometry and tick visibility', () => {
  it('maps indices and ratios symmetrically within bounds', () => {
    expect(ratioForIndex(0, 4)).toBe(0)
    expect(ratioForIndex(3, 4)).toBe(1)
    expect(ratioForIndex(1, 1)).toBe(0)
    expect(indexForRatio(0, 4)).toBe(0)
    expect(indexForRatio(0.66, 4)).toBe(2)
    expect(indexForRatio(1.4, 4)).toBe(3)
    expect(indexForRatio(-0.5, 4)).toBe(0)
  })

  it('controls tick label visibility across all modes', () => {
    expect(shouldShowTickLabel('off', 0, 4, 0)).toBe(false)
    expect(shouldShowTickLabel('always', 2, 6, 0)).toBe(true)
    expect(shouldShowTickLabel('ends', 0, 4, 1)).toBe(true)
    expect(shouldShowTickLabel('ends', 1, 4, 1)).toBe(false)
    expect(shouldShowTickLabel('ends', 3, 4, 1)).toBe(true)
    expect(shouldShowTickLabel('auto', 1, 4, 0)).toBe(true)
    expect(shouldShowTickLabel('auto', 2, 6, 2)).toBe(true)
    expect(shouldShowTickLabel('auto', 3, 6, 2)).toBe(false)
  })
})
