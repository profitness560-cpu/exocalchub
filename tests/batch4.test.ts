import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'calorie-deficit', 'calorie-surplus', 'visceral-fat', 'body-surface-area',
  'weightlifting-plate', 'workout-volume', 'weight-gain-timeline', 'steps-distance',
  'amortization', 'monthly-budget', 'salary-to-hourly', 'speed-distance-time',
] as const

const get = (id: string) => calculatorMap.get(id)!
const calculate = (id: string, values: Record<string, number>) => get(id).calculate(values)

describe('batch 4: registration and URLs', () => {
  it('registers all 12 roadmap calculators with unique paths', () => {
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
    }
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
  })

  it('counts 146 calculators (111 before batch 5 + 35 new): Health 39, Finance 22, Everyday 1, Construction 35', () => {
    expect(calculators).toHaveLength(146)
    expect(calculators.filter((c) => c.category === 'health')).toHaveLength(39)
    expect(calculators.filter((c) => c.category === 'finance')).toHaveLength(22)
    expect(calculators.filter((c) => c.category === 'everyday')).toHaveLength(1)
  })
})

describe('batch 4: calculations (hand-verified)', () => {
  it('calorie deficit: 2,500 maintenance at 0.5 kg/week eats 1,950', () => {
    const r = calculate('calorie-deficit', { maintenance: 2500, rate: 0.5 })
    expect(r.headline).toBe('1,950 calories/day')
    expect(r.details.join(' ')).toContain('Daily deficit: 550 calories')
  })
  it('calorie surplus: 2,500 maintenance at 0.25 kg/week eats 2,775', () => {
    const r = calculate('calorie-surplus', { maintenance: 2500, rate: 0.25 })
    expect(r.headline).toBe('2,775 calories/day')
    expect(r.details.join(' ')).toContain('Daily surplus: 275 calories')
  })
  it('visceral fat: Samouda man 90/55/40 gives 131 cm²', () => {
    const r = calculate('visceral-fat', { sex: 1, age: 40, waist: 90, thigh: 55, weight: 80, height: 178 })
    expect(r.headline).toBe('131 cm² estimated visceral fat')
  })
  it('visceral fat: Samouda woman gives about 94 cm²', () => {
    // BMI 25 at 160cm/64kg: 172 - 199.65 + 58.4 + 155.5 - 92.713 = 93.54
    const r = calculate('visceral-fat', { sex: 0, age: 40, waist: 80, thigh: 55, weight: 64, height: 160 })
    expect(r.headline).toBe('94 cm² estimated visceral fat')
  })
  it('body surface area: 70 kg, 175 cm gives 1.84 m²', () => {
    expect(calculate('body-surface-area', { weight: 70, height: 175 }).headline).toBe('1.84 m²')
  })
  it('plates: 100 kg on a 20 kg bar is 25 + 15 per side', () => {
    const r = calculate('weightlifting-plate', { target: 100, bar: 20 })
    expect(r.headline).toBe('25 kg + 15 kg per side')
    expect(r.details.join(' ')).toContain('Exact target weight')
  })
  it('plates: 61 kg cannot be loaded exactly, 60 kg is closest below', () => {
    const r = calculate('weightlifting-plate', { target: 61, bar: 20 })
    expect(r.details.join(' ')).toContain('Total loaded: 60 kg')
    expect(r.details.join(' ')).toContain('1 kg short')
  })
  it('plates: target below bar is invalid', () => {
    expect(calculate('weightlifting-plate', { target: 15, bar: 20 }).headline).toBe('Invalid result')
  })
  it('workout volume: 4x8x60 + 3x10x40 = 3,120 kg', () => {
    const r = calculate('workout-volume', { sets1: 4, reps1: 8, weight1: 60, sets2: 3, reps2: 10, weight2: 40, sets3: 0, reps3: 0, weight3: 0 })
    expect(r.headline).toBe('3,120 kg total volume')
    expect(r.details.join(' ')).toContain('Total repetitions: 62')
  })
  it('weight gain timeline: 60 to 65 kg at 0.25/week is 20 weeks', () => {
    const r = calculate('weight-gain-timeline', { current: 60, target: 65, rate: 0.25 })
    expect(r.headline).toBe('20 weeks')
    expect(r.details.join(' ')).toContain('275 kcal/day')
  })
  it('steps to miles: 10,000 steps at 76.2 cm stride is 4.73 miles', () => {
    expect(calculate('steps-distance', { mode: 0, value: 10000, stride: 76.2 }).headline).toBe('4.73 miles')
  })
  it('miles to steps: 5 miles at 76.2 cm stride is 10,560 steps', () => {
    expect(calculate('steps-distance', { mode: 1, value: 5, stride: 76.2 }).headline).toBe('10,560 steps')
  })
  it('amortization: $200,000 at 6% over 30 years', () => {
    const r = calculate('amortization', { principal: 200000, rate: 6, years: 30 })
    expect(r.headline).toBe('$1,199.10 / month')
    expect(r.details.join(' ')).toContain('First payment: $1,000.00 interest + $199.10 principal')
    expect(r.details.join(' ')).toContain('Total interest: $231,676.38')
  })
  it('monthly budget: $5,000 income, $3,000 spending leaves $2,000', () => {
    const r = calculate('monthly-budget', { income: 5000, housing: 1500, food: 600, transport: 300, utilities: 200, other: 400 })
    expect(r.headline).toBe('$2,000.00 left over')
    expect(r.details.join(' ')).toContain('Spending is 60% of income')
  })
  it('monthly budget over income reports over budget', () => {
    const r = calculate('monthly-budget', { income: 2000, housing: 1500, food: 600, transport: 300, utilities: 200, other: 400 })
    expect(r.headline).toBe('$1,000.00 over budget')
  })
  it('salary to hourly: $52,000 at 40h x 52wk is $25.00/hour', () => {
    const r = calculate('salary-to-hourly', { salary: 52000, hours: 40, weeks: 52 })
    expect(r.headline).toBe('$25.00 / hour')
    expect(r.details.join(' ')).toContain('Monthly: $4,333.33')
  })
  it('speed distance time: solves all three directions', () => {
    expect(calculate('speed-distance-time', { mode: 0, distance: 100, time: 2, speed: 0 }).headline).toBe('50 km/h')
    expect(calculate('speed-distance-time', { mode: 1, distance: 0, time: 2, speed: 50 }).headline).toBe('100 km')
    expect(calculate('speed-distance-time', { mode: 2, distance: 100, time: 0, speed: 50 }).headline).toBe('2 hours')
  })
})

describe('batch 4: field validation', () => {
  it('select fields accept only their option values', () => {
    const steps = get('steps-distance')
    expect(validateFieldValues(steps, { mode: '0', value: '10000', stride: '76.2' }).errors).toEqual({})
    expect(validateFieldValues(steps, { mode: '7', value: '10000', stride: '76.2' }).errors.mode).toBeTruthy()
  })
})
