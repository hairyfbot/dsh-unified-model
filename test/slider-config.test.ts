import { describe, expect, it } from 'vitest'
import {
  indexForRatio,
  ratioForIndex,
  resolveSliderConfig,
  resolveSliderPaletteColors,
  shouldShowTickLabel,
} from '@/utils/slider-config'

describe('resolveSliderConfig', () => {
  it('defaults to disabled compact stepped slider and resolves auto effect by variant', () => {
    const off = resolveSliderConfig(undefined)
    expect(off.enabled).toBe(false)
    expect(off.variant).toBe('compact')
    expect(off.dragMode).toBe('step')
    expect(off.effect).toBe('none')

    const pill = resolveSliderConfig({ variant: 'pill' })
    expect(pill.enabled).toBe(true)
    expect(pill.variant).toBe('pill')
    expect(pill.effect).toBe('particles')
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
          maxOnly: true,
          speed: 99,
          trail: false,
          gradientColors: ['#111111', '#222222', 'bad;color'],
          gradientReverse: true,
        },
        palette: 'violet',
        closeOnCommit: true,
        keyboardDebounceMs: 350,
      },
      {
        enabled: true,
        variant: 'compact',
        palette: 'mist',
      },
    )

    expect(resolved.enabled).toBe(true)
    expect(resolved.variant).toBe('block')
    expect(resolved.dragMode).toBe('smooth')
    expect(resolved.thumbShape).toBe('rounded')
    expect(resolved.thumbSize).toBe('large')
    expect(resolved.ticks).toBe('off')
    expect(resolved.effect).toBe('gradient')
    expect(resolved.effectOptions.maxOnly).toBe(true)
    expect(resolved.effectOptions.speed).toBe(3)
    expect(resolved.effectOptions.trail).toBe(false)
    expect(resolved.effectOptions.gradientColors).toEqual(['#111111', '#222222'])
    expect(resolved.effectOptions.gradientReverse).toBe(true)
    expect(resolved.paletteId).toBe('violet')
    expect(resolved.closeOnCommit).toBe(true)
    expect(resolved.keyboardDebounceMs).toBe(350)
  })

  it('resolves built-in light/dark palettes and sanitizes custom color overrides', () => {
    const preset = resolveSliderConfig({ palette: 'frost' })
    expect(resolveSliderPaletteColors(preset, false).fill).toBe('#0ca678')
    expect(resolveSliderPaletteColors(preset, true).fill).toBe('#38d9a9')

    const custom = resolveSliderConfig({
      palette: {
        fill: '#ff5500',
        track: 'rgba(0, 0, 0, 0.2)',
        accent: 'javascript:alert(1);',
      },
    })
    const colors = resolveSliderPaletteColors(custom, false)
    expect(colors.fill).toBe('#ff5500')
    expect(colors.track).toBe('rgba(0, 0, 0, 0.2)')
    expect(colors.accent).toBeUndefined()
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
