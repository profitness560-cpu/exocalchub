import { afterEach, describe, expect, it, vi } from 'vitest'
import { getMeasurementId, initGA, isAnalyticsEnabled, trackGAEvent, trackPageView } from '../src/lib/ga4'

describe('GA4 bridge (Phase 4)', () => {
  it('is inactive when no Measurement ID is configured: nothing loads, nothing is sent', () => {
    expect(getMeasurementId()).toBeUndefined()
    expect(isAnalyticsEnabled()).toBe(false)
    expect(initGA()).toBe(false)
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull()
    expect(window.dataLayer).toBeUndefined()
    // These must be safe no-ops, not errors.
    expect(() => trackPageView('/calculators/bmi')).not.toThrow()
    expect(() => trackGAEvent('calculator_use', { calculator_id: 'bmi' })).not.toThrow()
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull()
  })
})

describe('GA4 gtag command format (no-hits regression, 2026-12-28)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
    delete window.dataLayer
    delete window.gtag
    document.head.innerHTML = ''
  })

  it('pushes the arguments object, not a plain Array, so gtag.js processes commands', async () => {
    vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST123456')
    vi.resetModules()
    const ga4 = await import('../src/lib/ga4')

    expect(ga4.initGA()).toBe(true)
    ga4.trackPageView('/calculators/bmi')

    const entries = window.dataLayer ?? []
    // 'js', 'config' (send_page_view: false), then manual 'event' page_view.
    expect(entries).toHaveLength(3)
    for (const entry of entries) {
      // gtag.js silently ignores plain Arrays; it requires Arguments.
      expect(Array.isArray(entry)).toBe(false)
      expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]')
    }
    const commands = entries.map((entry) =>
      Array.from(entry as ArrayLike<unknown>),
    )
    expect(commands[0][0]).toBe('js')
    expect(commands[1][0]).toBe('config')
    expect(commands[1][1]).toBe('G-TEST123456')
    expect(commands[1][2]).toMatchObject({ send_page_view: false })
    expect(commands[2][0]).toBe('event')
    expect(commands[2][1]).toBe('page_view')
    expect(commands[2][2]).toMatchObject({ page_path: '/calculators/bmi' })
  })
})
