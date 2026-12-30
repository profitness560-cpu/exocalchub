import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { categories, visibleCategories } from '../src/data/categories'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = ["fuel-economy","fuel-cost-per-mile","vehicle-depreciation","auto-lease","lease-vs-buy","vehicle-affordability","car-insurance-estimator","vehicle-registration-cost","road-tax","vehicle-maintenance-cost","tire-size","tire-pressure","wheel-offset","engine-displacement","horsepower","torque","power-to-weight","braking-distance","stopping-distance","ev-charging-cost","electric-vehicle-range","battery-capacity","charging-time","vehicle-resale-value","total-cost-of-car-ownership"] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch 9 automotive: registration, duplicates and URLs', () => {
  it('registers all 25 new roadmap automotive calculators (items 224-249 excluding Speed Distance Time, already live) with unique ids, names and paths across 390', () => {
    expect(NEW_IDS).toHaveLength(25)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
      expect(get(id).category).toBe('automotive')
    }
    expect(calculatorMap.has('speed-distance-time')).toBe(true)
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.name)).size).toBe(calculators.length)
  })
  it('counts 390 calculators (362 before batches 14-15 + 28 new), 25 in Automotive, 26 in Travel', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'automotive')).toHaveLength(25)
    expect(calculators.filter((c) => c.category === 'travel')).toHaveLength(26)
    expect(categories.some((c) => c.id === 'automotive')).toBe(true)
    expect(visibleCategories(calculators).some((c) => c.id === 'automotive')).toBe(true)
  })
  it('near-duplicates are differentiated from Travel and existing calculators', () => {
    expect(get('fuel-economy').calculate({ distance: 500, fuel: 40 }).details.join(' ')).toMatch(/Fuel Cost Calculator/)
    expect(get('fuel-cost-per-mile').calculate({ consumption: 8, price: 1.5 }).details.join(' ')).toMatch(/Mileage Reimbursement/)
    expect(get('vehicle-depreciation').calculate({ price: 30000, years: 5, rate: 15 }).details.join(' ')).toMatch(/Vehicle Resale Value/)
    expect(get('vehicle-resale-value').calculate({ price: 25000, age: 4, rate: 12, condition: 0.9 }).details.join(' ')).toMatch(/Vehicle Depreciation/)
    expect(get('stopping-distance').calculate({ speed: 50, reaction: 1.5, deceleration: 7 }).details.join(' ')).toMatch(/Braking Distance/)
    expect(get('auto-lease').calculate({ price: 30000, down: 3000, residual: 15000, term: 36, rate: 6 }).details.join(' ')).toMatch(/Auto Loan Calculator/)
    expect(get('ev-charging-cost').calculate({ capacity: 60, start: 20, end: 80, price: 0.3, efficiency: 90 }).details.join(' ')).toMatch(/Charging Time/)
  })
  it('safety-related calculators carry estimate / manufacturer wording, no guarantees', () => {
    expect(get('braking-distance').calculate({ speed: 50, deceleration: 7 }).details.join(' ')).toMatch(/never use this as a safety guarantee/i)
    expect(get('tire-pressure').calculate({ recommended: 32, current: 28 }).details.join(' ')).toMatch(/door placard/)
    expect(get('tire-size').calculate({ width: 205, aspect: 55, rim: 16 }).details.join(' ')).toMatch(/manufacturer approved sizes/)
  })
})

describe('batch 9 automotive: calculations (hand-verified)', () => {
  it('fuel-economy', () => { expect(headline('fuel-economy', { distance: 500, fuel: 40 })).toBe('8 litres per 100 km') })
  it('fuel-cost-per-mile', () => { expect(headline('fuel-cost-per-mile', { consumption: 8, price: 1.5 })).toBe('$0.19 fuel cost per mile') })
  it('vehicle-depreciation', () => { expect(headline('vehicle-depreciation', { price: 30000, years: 5, rate: 15 })).toBe('$13,311.16 estimated value') })
  it('auto-lease', () => { expect(headline('auto-lease', { price: 30000, down: 3000, residual: 15000, term: 36, rate: 6 })).toBe('$438.33 estimated monthly lease payment') })
  it('lease-vs-buy cheaper, dearer and equal', () => {
    expect(headline('lease-vs-buy', { months: 36, leaseMonthly: 400, leaseUpfront: 2000, buyMonthly: 600, buyUpfront: 5000, resale: 15000 })).toBe('Buying is about $4,800.00 cheaper')
    expect(headline('lease-vs-buy', { months: 12, leaseMonthly: 300, leaseUpfront: 0, buyMonthly: 500, buyUpfront: 0, resale: 1000 })).toBe('Leasing is about $1,400.00 cheaper')
    expect(headline('lease-vs-buy', { months: 10, leaseMonthly: 100, leaseUpfront: 0, buyMonthly: 100, buyUpfront: 0, resale: 0 })).toBe('Lease and buy cost about the same')
  })
  it('vehicle-affordability and no-room budget', () => {
    expect(headline('vehicle-affordability', { income: 5000, debts: 500, percent: 15, down: 5000, term: 60, rate: 6 })).toBe('About $17,931.39 maximum vehicle price')
    expect(headline('vehicle-affordability', { income: 2000, debts: 500, percent: 15, down: 0, term: 60, rate: 6 })).toBe('No room in this budget for a car payment')
    expect(headline('vehicle-affordability', { income: 5000, debts: 0, percent: 10, down: 0, term: 10, rate: 0 })).toBe('About $5,000.00 maximum vehicle price')
  })
  it('car-insurance-estimator', () => { expect(headline('car-insurance-estimator', { value: 20000, rate: 5, risk: 1, discount: 0 })).toBe('$1,000.00 estimated annual premium') })
  it('vehicle-registration-cost', () => { expect(headline('vehicle-registration-cost', { base: 50, value: 20000, taxRate: 1, admin: 25 })).toBe('$275.00 estimated registration cost') })
  it('road-tax above and below threshold', () => {
    expect(headline('road-tax', { base: 100, co2: 150, threshold: 100, rate: 2 })).toBe('$200.00 estimated annual road tax')
    expect(headline('road-tax', { base: 100, co2: 80, threshold: 100, rate: 2 })).toBe('$100.00 estimated annual road tax')
  })
  it('vehicle-maintenance-cost', () => { expect(headline('vehicle-maintenance-cost', { services: 2, serviceCost: 250, tyres: 400, repairs: 600, distance: 15000 })).toBe('$1,500.00 estimated maintenance per year') })
  it('tire-size', () => { expect(headline('tire-size', { width: 205, aspect: 55, rim: 16 })).toBe('631.9 mm overall tyre diameter') })
  it('tire-pressure under, over and exact', () => {
    expect(headline('tire-pressure', { recommended: 32, current: 28 })).toBe('4 psi under-inflated (12.5% low)')
    expect(headline('tire-pressure', { recommended: 32, current: 36 })).toBe('4 psi over-inflated (12.5% high)')
    expect(headline('tire-pressure', { recommended: 32, current: 32 })).toBe('At the recommended pressure')
  })
  it('wheel-offset positive and negative', () => {
    expect(headline('wheel-offset', { backspacing: 5.5, overallWidth: 8 })).toBe('38.1 mm wheel offset')
    expect(headline('wheel-offset', { backspacing: 3.5, overallWidth: 8 })).toBe('-12.7 mm wheel offset')
  })
  it('engine-displacement', () => { expect(headline('engine-displacement', { bore: 86, stroke: 86, cylinders: 4 })).toBe('1,998 cc engine displacement') })
  it('horsepower', () => { expect(headline('horsepower', { torque: 300, rpm: 6000 })).toBe('252.8 horsepower') })
  it('torque', () => { expect(headline('torque', { power: 200, rpm: 5000 })).toBe('284.8 Nm torque') })
  it('power-to-weight', () => { expect(headline('power-to-weight', { power: 200, weight: 1250 })).toBe('160 horsepower per tonne') })
  it('braking-distance', () => { expect(headline('braking-distance', { speed: 50, deceleration: 7 })).toBe('13.78 metres braking distance (estimate)') })
  it('stopping-distance', () => { expect(headline('stopping-distance', { speed: 50, reaction: 1.5, deceleration: 7 })).toBe('34.61 metres stopping distance (estimate)') })
  it('ev-charging-cost', () => { expect(headline('ev-charging-cost', { capacity: 60, start: 20, end: 80, price: 0.3, efficiency: 90 })).toBe('$12.00 estimated charging cost') })
  it('electric-vehicle-range', () => { expect(headline('electric-vehicle-range', { capacity: 60, consumption: 15, reserve: 10 })).toBe('360 km estimated range') })
  it('battery-capacity both modes (conditional fields)', () => {
    expect(headline('battery-capacity', { mode: 1, voltage: 400, ampHours: 150, kilowattHours: 0 })).toBe('60 kWh battery capacity')
    expect(headline('battery-capacity', { mode: 2, voltage: 400, ampHours: 0, kilowattHours: 60 })).toBe('150 amp-hours battery capacity')
    // Irrelevant field is ignored by field validation in each mode.
    expect(validateFieldValues(get('battery-capacity'), { mode: '1', voltage: '400', ampHours: '150', kilowattHours: '' }).errors).toEqual({})
    expect(validateFieldValues(get('battery-capacity'), { mode: '2', voltage: '400', ampHours: '', kilowattHours: '60' }).errors).toEqual({})
    expect(Object.keys(validateFieldValues(get('battery-capacity'), { mode: '1', voltage: '400', ampHours: '', kilowattHours: '60' }).errors)).toContain('ampHours')
  })
  it('charging-time', () => { expect(headline('charging-time', { energy: 36, power: 7, efficiency: 90 })).toBe('5.71 hours estimated charging time') })
  it('vehicle-resale-value', () => { expect(headline('vehicle-resale-value', { price: 25000, age: 4, rate: 12, condition: 0.9 })).toBe('$13,493.15 estimated resale value') })
  it('total-cost-of-car-ownership', () => { expect(headline('total-cost-of-car-ownership', { price: 30000, years: 5, fuel: 1500, insurance: 1000, maintenance: 800, tax: 300, resale: 12000, distance: 15000 })).toBe('$36,000.00 total cost of ownership') })

  it('invalid, zero, inverted and impossible inputs are refused, never misleading zero results', () => {
    expect(headline('fuel-economy', { distance: 0, fuel: 40 })).toBe('Invalid result')
    expect(headline('fuel-economy', { distance: 500, fuel: 0 })).toBe('Invalid result')
    expect(headline('vehicle-depreciation', { price: 30000, years: 5, rate: 100 })).toBe('Invalid result')
    expect(headline('auto-lease', { price: 30000, down: 30000, residual: 0, term: 36, rate: 6 })).toBe('Invalid result')
    expect(headline('auto-lease', { price: 30000, down: 3000, residual: 28000, term: 36, rate: 6 })).toBe('Invalid result')
    expect(headline('lease-vs-buy', { months: 36, leaseMonthly: 400, leaseUpfront: 0, buyMonthly: 100, buyUpfront: 0, resale: 99999 })).toBe('Invalid result')
    expect(headline('car-insurance-estimator', { value: 20000, rate: 5, risk: 1, discount: 100 })).toBe('Invalid result')
    expect(headline('vehicle-maintenance-cost', { services: 2, serviceCost: 250, tyres: 0, repairs: 0, distance: 0 })).toBe('Invalid result')
    expect(headline('tire-pressure', { recommended: 0, current: 28 })).toBe('Invalid result')
    expect(headline('horsepower', { torque: 300, rpm: 0 })).toBe('Invalid result')
    expect(headline('braking-distance', { speed: 50, deceleration: 0 })).toBe('Invalid result')
    expect(headline('ev-charging-cost', { capacity: 60, start: 80, end: 20, price: 0.3, efficiency: 90 })).toBe('Invalid result')
    expect(headline('ev-charging-cost', { capacity: 60, start: 20, end: 20, price: 0.3, efficiency: 90 })).toBe('Invalid result')
    expect(headline('ev-charging-cost', { capacity: 60, start: 20, end: 80, price: 0.3, efficiency: 110 })).toBe('Invalid result')
    expect(headline('electric-vehicle-range', { capacity: 60, consumption: 0, reserve: 10 })).toBe('Invalid result')
    expect(headline('electric-vehicle-range', { capacity: 60, consumption: 15, reserve: 100 })).toBe('Invalid result')
    expect(headline('battery-capacity', { mode: 1, voltage: 400, ampHours: 0, kilowattHours: 60 })).toBe('Invalid result')
    expect(headline('charging-time', { energy: 36, power: 0, efficiency: 90 })).toBe('Invalid result')
    expect(headline('total-cost-of-car-ownership', { price: 30000, years: 5, fuel: 0, insurance: 0, maintenance: 0, tax: 0, resale: 31000, distance: 15000 })).toBe('Invalid result')
    expect(headline('fuel-cost-per-mile', { consumption: -8, price: 1.5 })).toBe('Invalid result')
  })
  it('empty and non-numeric field values are blocked by field validation', () => {
    const errors = validateFieldValues(get('fuel-economy'), { distance: '', fuel: 'abc' }).errors
    expect(Object.keys(errors).length).toBeGreaterThan(0)
    expect(validateFieldValues(get('fuel-economy'), { distance: '500', fuel: '40' }).errors).toEqual({})
  })
})
