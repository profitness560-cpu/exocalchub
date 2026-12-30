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

  it('counts 390 calculators (362 before batches 14-15 + 28 new): Health 56, Finance 50, Everyday 10, Construction 35, Business 31', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'health')).toHaveLength(56)
    expect(calculators.filter((c) => c.category === 'finance')).toHaveLength(50)
    expect(calculators.filter((c) => c.category === 'everyday')).toHaveLength(10)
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

describe('batch 4: speed distance time conditional validation (regression)', () => {
  const sdt = get('speed-distance-time')
  const validate = (values: Record<string, string>) => validateFieldValues(sdt, values)

  it('solve for speed requires distance and time only', () => {
    const ok = validate({ mode: '0', distance: '100', time: '2', speed: '' })
    expect(ok.errors).toEqual({})
    expect(sdt.calculate(ok.numeric).headline).toBe('50 km/h')
    // Solved-for field is ignored even if it holds a stray value.
    expect(validate({ mode: '0', distance: '100', time: '2', speed: '999' }).errors).toEqual({})
    expect(validate({ mode: '0', distance: '', time: '2' }).errors.distance).toBe('Enter distance.')
    expect(validate({ mode: '0', distance: '100', time: '' }).errors.time).toBe('Enter time.')
    expect(validate({ mode: '0', distance: '0', time: '2' }).errors.distance).toBe('Enter a distance above zero.')
    expect(validate({ mode: '0', distance: '100', time: '0' }).errors.time).toBe('Enter a time above zero.')
    expect(validate({ mode: '0', distance: '-5', time: '2' }).errors.distance).toBeTruthy()
    expect(validate({ mode: '0', distance: '100', time: '-2' }).errors.time).toBeTruthy()
    expect(validate({ mode: '0', distance: 'abc', time: '2' }).errors.distance).toBe('Enter a valid number.')
    expect(validate({ mode: '0', distance: '100', time: 'abc' }).errors.time).toBe('Enter a valid number.')
  })

  it('solve for distance requires speed and time only (no incorrect zero)', () => {
    const ok = validate({ mode: '1', speed: '50', time: '2', distance: '' })
    expect(ok.errors).toEqual({})
    expect(sdt.calculate(ok.numeric).headline).toBe('100 km')
    expect(validate({ mode: '1', speed: '50', time: '2', distance: '999' }).errors).toEqual({})
    // Regression: time used to be optional in this mode, so an empty time
    // silently produced "0 km".
    expect(validate({ mode: '1', speed: '50', time: '' }).errors.time).toBe('Enter time.')
    expect(validate({ mode: '1', speed: '', time: '2' }).errors.speed).toBe('Enter speed.')
    expect(validate({ mode: '1', speed: '0', time: '2' }).errors.speed).toBe('Enter a speed above zero.')
    expect(validate({ mode: '1', speed: '50', time: '0' }).errors.time).toBe('Enter a time above zero.')
    expect(validate({ mode: '1', speed: '-50', time: '2' }).errors.speed).toBeTruthy()
    expect(validate({ mode: '1', speed: '50', time: '-1' }).errors.time).toBeTruthy()
    expect(validate({ mode: '1', speed: 'abc', time: '2' }).errors.speed).toBe('Enter a valid number.')
    expect(validate({ mode: '1', speed: '50', time: 'abc' }).errors.time).toBe('Enter a valid number.')
  })

  it('solve for time requires distance and speed only (no incorrect zero)', () => {
    const ok = validate({ mode: '2', distance: '100', speed: '50', time: '' })
    expect(ok.errors).toEqual({})
    expect(sdt.calculate(ok.numeric).headline).toBe('2 hours')
    expect(validate({ mode: '2', distance: '100', speed: '50', time: '999' }).errors).toEqual({})
    // Regression: distance and speed used to be optional in this mode, so
    // missing inputs silently produced "0 hours" / an invalid result.
    expect(validate({ mode: '2', distance: '', speed: '50' }).errors.distance).toBe('Enter distance.')
    expect(validate({ mode: '2', distance: '100', speed: '' }).errors.speed).toBe('Enter speed.')
    expect(validate({ mode: '2', distance: '0', speed: '50' }).errors.distance).toBe('Enter a distance above zero.')
    expect(validate({ mode: '2', distance: '100', speed: '0' }).errors.speed).toBe('Enter a speed above zero.')
    expect(validate({ mode: '2', distance: '-100', speed: '50' }).errors.distance).toBeTruthy()
    expect(validate({ mode: '2', distance: '100', speed: '-50' }).errors.speed).toBeTruthy()
    expect(validate({ mode: '2', distance: 'abc', speed: '50' }).errors.distance).toBe('Enter a valid number.')
    expect(validate({ mode: '2', distance: '100', speed: 'abc' }).errors.speed).toBe('Enter a valid number.')
  })

  it('calculate() itself refuses missing/zero inputs in every mode', () => {
    for (const values of [
      { mode: 0, distance: 0, time: 2 }, { mode: 0, distance: 100, time: 0 },
      { mode: 1, speed: 0, time: 2 }, { mode: 1, speed: 50, time: 0 },
      { mode: 2, distance: 0, speed: 50 }, { mode: 2, distance: 100, speed: 0 },
      { mode: 0, distance: -100, time: 2 }, { mode: 0, distance: 100, time: Number.NaN },
      { mode: 1, speed: -50, time: 2 }, { mode: 1, speed: 50, time: Number.NaN },
      { mode: 2, distance: -100, speed: 50 }, { mode: 2, distance: 100, speed: Number.NaN },
    ]) {
      const result = sdt.calculate(values)
      expect(result.headline).toBe('Invalid result')
      expect(result.headline).not.toMatch(/^0 /)
    }
  })

  it('other conditional fields keep their behaviour (single-value requiredWhen)', () => {
    const ratio = get('ratio')
    // Simplify mode: known value not required.
    expect(validateFieldValues(ratio, { mode: '1', a: '2', b: '3', c: '' }).errors).toEqual({})
    // Scale mode: known value required.
    expect(validateFieldValues(ratio, { mode: '0', a: '2', b: '3', c: '' }).errors.c).toBeTruthy()
    const bodyFat = calculatorMap.get('body-fat')!
    const male = { waist: '90', neck: '40', hip: '', height: '178', sex: '1' }
    expect(validateFieldValues(bodyFat, male).errors).toEqual({})
    expect(validateFieldValues(bodyFat, { ...male, sex: '0' }).errors.hip).toBeTruthy()
  })
})
