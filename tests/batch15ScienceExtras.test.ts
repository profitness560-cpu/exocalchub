import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { visibleCategories } from '../src/data/categories'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'density', 'force', 'pressure', 'energy', 'power', 'ohms-law', 'solar',
  'take-home-pay', 'hourly-to-salary', 'caffeine-intake', 'walking-speed',
] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch15ScienceExtras: registration and duplicates', () => {
  it('registers 11 calculators, unique across 390, completing the target', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'science')).toHaveLength(7)
    expect(calculators.filter((c) => c.category === 'finance')).toHaveLength(50)
    expect(calculators.filter((c) => c.category === 'health')).toHaveLength(56)
    expect(visibleCategories(calculators).some((c) => c.id === 'science')).toBe(true)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
    }
    expect(get('solar').name).toBe('Solar Calculator')
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.name)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
  })

  it('empty inputs produce validation errors', () => {
    for (const id of NEW_IDS) {
      const values = Object.fromEntries(get(id).fields.map((f) => [f.id, '']))
      expect(Object.keys(validateFieldValues(get(id), values).errors).length).toBeGreaterThan(0)
    }
  })

  it('solar states estimates, assumptions and no guarantee', () => {
    expect(get('solar').explanation).toMatch(/planning estimate, not a quote or a guarantee/i)
    const result = get('solar').calculate({
      monthlyUse: 600, panelWatts: 400, sunHours: 5, price: 0.2, systemCost: 8000, performance: 80,
    })
    expect(result.details.join(' ')).toMatch(/performance ratio/i)
    expect(result.details.join(' ')).toMatch(/not a quote or a guarantee/i)
  })
})

describe('batch15ScienceExtras: hand-verified samples', () => {
  it('density', () => { expect(headline('density', { mass: 270, volume: 100 })).toBe('2.7 g/cm³ density') })
  it('force', () => { expect(headline('force', { mass: 10, acceleration: 9.8 })).toBe('98 newtons of force') })
  it('pressure', () => { expect(headline('pressure', { force: 1000, area: 2 })).toBe('500 pascals of pressure') })
  it('energy', () => { expect(headline('energy', { power: 1000, hours: 2 })).toBe('2 kWh of energy') })
  it('power', () => { expect(headline('power', { work: 1000, seconds: 10 })).toBe('100 watts of power') })
  it('ohms-law all modes', () => {
    expect(headline('ohms-law', { mode: 0, voltage: 0, current: 2, resistance: 6 })).toBe('12 volts')
    expect(headline('ohms-law', { mode: 1, voltage: 12, current: 0, resistance: 6 })).toBe('2 amps')
    expect(headline('ohms-law', { mode: 2, voltage: 12, current: 2, resistance: 0 })).toBe('6 ohms')
  })
  it('solar', () => {
    const result = get('solar').calculate({
      monthlyUse: 600, panelWatts: 400, sunHours: 5, price: 0.2, systemCost: 8000, performance: 80,
    })
    expect(result.headline).toBe('13 panels (5.2 kW system)')
    expect(result.details[0]).toContain('7,592 kWh per year')
    expect(result.details[1]).toContain('$1,440.00 per year')
    expect(result.details[2]).toContain('5.56 years')
  })
  it('take-home-pay', () => {
    expect(headline('take-home-pay', { gross: 5000, taxRate: 20, deductions: 300 })).toBe('$3,700.00 take-home pay per month')
  })
  it('hourly-to-salary', () => {
    expect(headline('hourly-to-salary', { hourly: 25, hours: 40, weeks: 52 })).toBe('$52,000.00 annual salary')
  })
  it('caffeine-intake', () => {
    expect(headline('caffeine-intake', { drinks: 3, perDrink: 95, limit: 400 })).toBe('285 mg caffeine per day')
  })
  it('walking-speed', () => {
    expect(headline('walking-speed', { distance: 5, minutes: 60 })).toBe('5 km/h walking speed')
  })
})

describe('batch15ScienceExtras: validation probing', () => {
  it('refuses zero denominators, negative, inverted and out-of-range inputs', () => {
    expect(headline('density', { mass: 270, volume: 0 })).toBe('Invalid result')
    expect(headline('force', { mass: 0, acceleration: 9.8 })).toBe('Invalid result')
    expect(headline('pressure', { force: 1000, area: 0 })).toBe('Invalid result')
    expect(headline('energy', { power: 1000, hours: 0 })).toBe('Invalid result')
    expect(headline('power', { work: 1000, seconds: 0 })).toBe('Invalid result')
    expect(headline('ohms-law', { mode: 1, voltage: 12, current: 0, resistance: 0 })).toBe('Invalid result')
    expect(headline('ohms-law', { mode: 2, voltage: 12, current: 0, resistance: 0 })).toBe('Invalid result')
    expect(headline('solar', { monthlyUse: 0, panelWatts: 400, sunHours: 5, price: 0.2, systemCost: 8000, performance: 80 })).toBe('Invalid result')
    expect(headline('solar', { monthlyUse: 600, panelWatts: 400, sunHours: 25, price: 0.2, systemCost: 8000, performance: 80 })).toBe('Invalid result')
    expect(headline('solar', { monthlyUse: 600, panelWatts: 400, sunHours: 5, price: 0.2, systemCost: 8000, performance: 101 })).toBe('Invalid result')
    expect(headline('solar', { monthlyUse: Number.NaN, panelWatts: 400, sunHours: 5, price: 0.2, systemCost: 8000, performance: 80 })).toBe('Invalid result')
    expect(headline('take-home-pay', { gross: 5000, taxRate: 101, deductions: 300 })).toBe('Invalid result')
    expect(headline('hourly-to-salary', { hourly: 25, hours: 40, weeks: 53 })).toBe('Invalid result')
    expect(headline('caffeine-intake', { drinks: 3, perDrink: 95, limit: 0 })).toBe('Invalid result')
    expect(headline('walking-speed', { distance: 5, minutes: 0 })).toBe('Invalid result')
  })

  it('uses explicit messages for zero force, zero savings and excess deductions', () => {
    expect(headline('force', { mass: 10, acceleration: 0 })).toBe('0 newtons of force')
    const solar = get('solar').calculate({
      monthlyUse: 600, panelWatts: 400, sunHours: 5, price: 0, systemCost: 8000, performance: 80,
    })
    expect(solar.details.join(' ')).toContain('Payback cannot be calculated')
    expect(headline('take-home-pay', { gross: 1000, taxRate: 20, deductions: 900 })).toBe('Deductions exceed gross pay')
    expect(headline('caffeine-intake', { drinks: 0, perDrink: 95, limit: 400 })).toBe('0 mg caffeine per day')
  })
})
