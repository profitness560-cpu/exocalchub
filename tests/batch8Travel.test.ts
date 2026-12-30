import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { categories, visibleCategories } from '../src/data/categories'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = ["trip-cost","flight-cost","fuel-cost","road-trip","driving-distance","travel-time","flight-time","time-zone-converter","jet-lag","currency-exchange","hotel-accommodation-cost","per-diem","travel-insurance-estimator","baggage-weight","luggage-size","packing-checklist","mileage-reimbursement","car-rental-cost","cruise-cost","vacation-days","date-difference","weekend-trip-planner","group-travel-cost","travel-savings","visa-stay-duration","travel-expense-split"] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch 8 travel: registration, duplicates and URLs', () => {
  it('registers all 26 roadmap travel calculators (items 198-223) with unique ids, names and paths across 390', () => {
    expect(NEW_IDS).toHaveLength(26)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
      expect(get(id).category).toBe('travel')
    }
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.name)).size).toBe(calculators.length)
  })
  it('counts 390 calculators (362 before batches 14-15 + 28 new), 26 in Travel, 35 in Education', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'travel')).toHaveLength(26)
    expect(calculators.filter((c) => c.category === 'education')).toHaveLength(35)
    expect(categories.some((c) => c.id === 'travel')).toBe(true)
    expect(visibleCategories(calculators).some((c) => c.id === 'travel')).toBe(true)
  })
  it('near-duplicates are differentiated from existing calculators', () => {
    expect(get('driving-distance').calculate({ speed: 80, hours: 5, breaks: 0.5 }).details.join(' ')).toMatch(/Speed Distance Time/)
    expect(get('date-difference').calculate({ startDay: 1, startMonth: 1, startYear: 2026, endDay: 11, endMonth: 1, endYear: 2026 }).details.join(' ')).toMatch(/Age Calculator/)
    expect(get('group-travel-cost').calculate({ shared: 900, personal: 200, travelers: 3 }).details.join(' ')).toMatch(/Travel Expense Split/)
    expect(get('currency-exchange').calculate({ amount: 100, rate: 0.92, fee: 2 }).details.join(' ')).toMatch(/does not fetch live exchange rates/)
    expect(get('time-zone-converter').calculate({ hour: 9, minute: 0, fromOffset: 0, toOffset: 5.5 }).details.join(' ')).toMatch(/daylight saving is not applied/)
  })
})

describe('batch 8 travel: calculations (hand-verified)', () => {
  it('trip-cost', () => { expect(headline('trip-cost', { transport: 500, lodging: 100, nights: 5, food: 50, days: 6, activities: 200, travelers: 2 })).toBe('$1,500.00 estimated trip cost') })
  it('flight-cost', () => { expect(headline('flight-cost', { fare: 300, passengers: 2, baggage: 50, tax: 10 })).toBe('$770.00 estimated flight cost') })
  it('fuel-cost one way and return', () => {
    expect(headline('fuel-cost', { distance: 500, consumption: 8, price: 1.5, trip: 1 })).toBe('$60.00 fuel cost')
    expect(headline('fuel-cost', { distance: 500, consumption: 8, price: 1.5, trip: 2 })).toBe('$120.00 fuel cost')
  })
  it('road-trip', () => { expect(headline('road-trip', { distance: 600, speed: 80, stops: 2, stopMinutes: 30 })).toBe('8.5 hours total road trip time') })
  it('driving-distance', () => { expect(headline('driving-distance', { speed: 80, hours: 5, breaks: 0.5 })).toBe('360 km driving distance') })
  it('travel-time', () => { expect(headline('travel-time', { departHour: 9, departMinute: 0, distance: 400, speed: 80, stops: 1, stopMinutes: 30 })).toBe('Arrival about 14:30') })
  it('flight-time', () => { expect(headline('flight-time', { distance: 6000, speed: 800, layover: 2, buffer: 2 })).toBe('11.5 hours total travel time') })
  it('time-zone-converter incl day shift', () => {
    expect(headline('time-zone-converter', { hour: 9, minute: 0, fromOffset: 0, toOffset: 5.5 })).toBe('14:30')
    expect(headline('time-zone-converter', { hour: 23, minute: 0, fromOffset: 0, toOffset: 5 })).toBe('04:00 (+1 day)')
    expect(headline('time-zone-converter', { hour: 1, minute: 0, fromOffset: 5, toOffset: 0 })).toBe('20:00 (-1 day)')
  })
  it('jet-lag east, west and zero', () => {
    expect(headline('jet-lag', { zones: 6, direction: 1 })).toBe('About 6 days to adjust (estimate)')
    expect(headline('jet-lag', { zones: 6, direction: 2 })).toBe('About 4 days to adjust (estimate)')
    expect(headline('jet-lag', { zones: 0, direction: 1 })).toBe('No jet lag expected')
  })
  it('currency-exchange', () => { expect(headline('currency-exchange', { amount: 100, rate: 0.92, fee: 2 })).toBe('90.16 units received') })
  it('hotel-accommodation-cost', () => { expect(headline('hotel-accommodation-cost', { nightly: 100, fees: 10, nights: 5, rooms: 1, tax: 10 })).toBe('$605.00 estimated accommodation cost') })
  it('per-diem', () => { expect(headline('per-diem', { rate: 75, days: 4, travelers: 2 })).toBe('$600.00 total per diem') })
  it('travel-insurance-estimator', () => { expect(headline('travel-insurance-estimator', { tripCost: 2000, rate: 5, travelers: 2 })).toBe('$200.00 estimated premium') })
  it('baggage-weight over and within', () => {
    expect(headline('baggage-weight', { bags: 2, weightEach: 25, allowance: 23, excessFee: 10 })).toBe('50 kg total — 4 kg over allowance')
    expect(headline('baggage-weight', { bags: 1, weightEach: 20, allowance: 23, excessFee: 10 })).toBe('20 kg total — within allowance')
  })
  it('luggage-size within and over', () => {
    expect(headline('luggage-size', { length: 70, width: 45, height: 25, limit: 158 })).toBe('140 cm linear — within limit')
    expect(headline('luggage-size', { length: 80, width: 50, height: 40, limit: 158 })).toBe('170 cm linear — over limit')
  })
  it('packing-checklist', () => { expect(headline('packing-checklist', { days: 5, travelers: 2, laundry: 0 })).toBe('About 28 clothing items to pack') })
  it('mileage-reimbursement', () => { expect(headline('mileage-reimbursement', { distance: 250, rate: 0.67, trips: 1 })).toBe('$167.50 mileage reimbursement') })
  it('car-rental-cost', () => { expect(headline('car-rental-cost', { daily: 40, days: 5, insurance: 15, tax: 10 })).toBe('$302.50 estimated rental cost') })
  it('cruise-cost', () => { expect(headline('cruise-cost', { fare: 800, travelers: 2, nights: 7, onboard: 50, gratuities: 15 })).toBe('$2,510.00 estimated cruise cost') })
  it('vacation-days remaining and over', () => {
    expect(headline('vacation-days', { allowance: 25, used: 5, planned: 10, holidays: 2 })).toBe('12 vacation days remaining')
    expect(headline('vacation-days', { allowance: 10, used: 8, planned: 5, holidays: 0 })).toBe('3 days over allowance')
  })
  it('date-difference', () => { expect(headline('date-difference', { startDay: 1, startMonth: 1, startYear: 2026, endDay: 11, endMonth: 1, endYear: 2026 })).toBe('10 days between dates') })
  it('weekend-trip-planner under and over', () => {
    expect(headline('weekend-trip-planner', { budget: 600, transport: 150, lodging: 80, nights: 2, food: 60, days: 3, activities: 0 })).toBe('$490.00 estimated — $110.00 under budget')
    expect(headline('weekend-trip-planner', { budget: 400, transport: 150, lodging: 80, nights: 2, food: 60, days: 3, activities: 0 })).toBe('$490.00 estimated — $90.00 over budget')
  })
  it('group-travel-cost', () => { expect(headline('group-travel-cost', { shared: 900, personal: 200, travelers: 3 })).toBe('$1,500.00 estimated group cost') })
  it('travel-savings and goal reached', () => {
    expect(headline('travel-savings', { goal: 3000, saved: 600, months: 12 })).toBe('Save $200.00 per month')
    expect(headline('travel-savings', { goal: 3000, saved: 3000, months: 12 })).toBe('Goal already reached')
  })
  it('visa-stay-duration', () => { expect(headline('visa-stay-duration', { entryDay: 1, entryMonth: 1, entryYear: 2026, allowed: 90 })).toBe('Last permitted day: 31 March 2026') })
  it('travel-expense-split owed, owing, settled', () => {
    expect(headline('travel-expense-split', { total: 900, travelers: 3, youPaid: 900 })).toBe('You are owed $600.00')
    expect(headline('travel-expense-split', { total: 900, travelers: 3, youPaid: 0 })).toBe('You owe $300.00')
    expect(headline('travel-expense-split', { total: 900, travelers: 3, youPaid: 300 })).toBe('You are settled up')
  })

  it('invalid, zero, inverted and impossible inputs are refused, never misleading zero results', () => {
    expect(headline('fuel-cost', { distance: 0, consumption: 8, price: 1.5, trip: 1 })).toBe('Invalid result')
    expect(headline('fuel-cost', { distance: 500, consumption: 0, price: 1.5, trip: 1 })).toBe('Invalid result')
    expect(headline('driving-distance', { speed: 80, hours: 5, breaks: 5 })).toBe('Invalid result')
    expect(headline('driving-distance', { speed: 80, hours: 5, breaks: 6 })).toBe('Invalid result')
    expect(headline('currency-exchange', { amount: 100, rate: 0, fee: 2 })).toBe('Invalid result')
    expect(headline('currency-exchange', { amount: 100, rate: 0.92, fee: 100 })).toBe('Invalid result')
    expect(headline('vacation-days', { allowance: 25, used: 5, planned: 2, holidays: 3 })).toBe('Invalid result')
    expect(headline('date-difference', { startDay: 30, startMonth: 2, startYear: 2026, endDay: 11, endMonth: 3, endYear: 2026 })).toBe('Invalid result')
    expect(headline('date-difference', { startDay: 11, startMonth: 1, startYear: 2026, endDay: 1, endMonth: 1, endYear: 2026 })).toBe('Invalid result')
    expect(headline('visa-stay-duration', { entryDay: 31, entryMonth: 4, entryYear: 2026, allowed: 90 })).toBe('Invalid result')
    expect(headline('travel-expense-split', { total: 900, travelers: 3, youPaid: 1000 })).toBe('Invalid result')
    expect(headline('trip-cost', { transport: -1, lodging: 100, nights: 5, food: 50, days: 6, activities: 0, travelers: 2 })).toBe('Invalid result')
    expect(headline('time-zone-converter', { hour: 24, minute: 0, fromOffset: 0, toOffset: 5 })).toBe('Invalid result')
  })
  it('empty and non-numeric field values are blocked by field validation', () => {
    const errors = validateFieldValues(get('fuel-cost'), { distance: '', consumption: 'abc', price: '1.5', trip: '1' }).errors
    expect(Object.keys(errors).length).toBeGreaterThan(0)
    expect(validateFieldValues(get('fuel-cost'), { distance: '500', consumption: '8', price: '1.5', trip: '1' }).errors).toEqual({})
  })
})
