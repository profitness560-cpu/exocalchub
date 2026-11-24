import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'

const get = (id: string) => calculators.find((calculator) => calculator.id === id)!
const calculate = (id: string, values: Record<string, number | string>) =>
  get(id).calculate(values as unknown as Record<string, number>)

// Feature branch calculator improvements (2026-11-24): calorie activity
// dropdown, percentage change, four fraction operations, average list
// input, ratio simplify, conditional Body Fat hip.
describe('calculator improvements', () => {
  it('calorie: activity is a dropdown with the five named levels', () => {
    const activity = get('calorie').fields.find((field) => field.id === 'activity')!
    expect(activity.type).toBe('select')
    expect(activity.options).toEqual([
      { value: 1.2, label: 'Sedentary — 1.2' },
      { value: 1.375, label: 'Lightly active — 1.375' },
      { value: 1.55, label: 'Moderately active — 1.55' },
      { value: 1.725, label: 'Very active — 1.725' },
      { value: 1.9, label: 'Extremely active — 1.9' },
    ])
  })

  it('calorie: the selected level feeds the TDEE calculation', () => {
    // Known-good: BMR 1780 × Moderate 1.55 = 2759 kcal.
    expect(calculate('calorie', { bmr: 1780, activity: 1.55 }).headline).toBe('2,759 calories/day')
    expect(calculate('calorie', { bmr: 1780, activity: 1.2 }).headline).toBe('2,136 calories/day')
    expect(calculate('calorie', { bmr: 1780, activity: 1.9 }).headline).toBe('3,382 calories/day')
    // The steps name the chosen level and show its exact multiplier.
    const result = calculate('calorie', { bmr: 1780, activity: 1.375 })
    expect(result.steps?.join(' ')).toContain('Lightly active')
    expect(result.steps?.join(' ')).toContain('1.375')
    // Worked example unchanged: 1,649 × 1.55 = 2,556.
    expect(calculate('calorie', { bmr: 1649, activity: 1.55 }).headline).toBe('2,556 calories/day')
    // A value that is not one of the five levels is rejected by validation.
    const calorie = calculatorMap.get('calorie')!
    expect(validateFieldValues(calorie, { bmr: '1780', activity: '1.4' }).errors.activity).toBe('Select a valid option.')
    expect(validateFieldValues(calorie, { bmr: '1780', activity: '1.55' }).errors).toEqual({})
  })

  it('percentage: existing modes still work', () => {
    expect(calculate('percentage', { principal: 200, rate: 15, mode: 0 }).headline).toBe('30')
    expect(calculate('percentage', { principal: 40, rate: 200, mode: 1 }).headline).toBe('20%')
  })

  it('percentage: percentage change mode', () => {
    // Known-good: 100 → 120 = +20%; 120 → 100 = −16.67%.
    expect(calculate('percentage', { principal: 100, rate: 120, mode: 2 }).headline).toBe('+20%')
    expect(calculate('percentage', { principal: 120, rate: 100, mode: 2 }).headline).toBe('-16.67%')
    expect(calculate('percentage', { principal: 100, rate: 120, mode: 2 }).details.join(' ')).toContain('increase')
    expect(calculate('percentage', { principal: 120, rate: 100, mode: 2 }).details.join(' ')).toContain('decrease')
    // No change, and a negative starting value uses |old|.
    expect(calculate('percentage', { principal: 50, rate: 50, mode: 2 }).headline).toBe('0%')
    expect(calculate('percentage', { principal: -100, rate: -50, mode: 2 }).headline).toBe('+50%')
    // Old value of zero is a clear error, not Infinity/NaN.
    expect(calculate('percentage', { principal: 0, rate: 50, mode: 2 }).headline).toBe('Invalid result')
  })

  it('fraction: addition is unchanged and is the default operation', () => {
    expect(calculate('fraction', { a: 1, b: 2, c: 1, d: 3 }).headline).toBe('5/6')
    expect(calculate('fraction', { a: 1, b: 2, c: 1, d: 3, operation: 0 }).headline).toBe('5/6')
    expect(calculate('fraction', { a: 1, b: 2, c: 1, d: 3, operation: 0 }).details).toEqual(['Decimal (approx.): 0.83'])
    expect(calculate('fraction', { a: 1, b: 4, c: 1, d: 4, operation: 0 }).details).toEqual(['Decimal: 0.5'])
  })

  it('fraction: subtraction, multiplication and division', () => {
    // Known-good: 1/2 − 1/3 = 1/6; 1/2 × 1/3 = 1/6; 1/2 ÷ 1/3 = 3/2.
    expect(calculate('fraction', { a: 1, b: 2, c: 1, d: 3, operation: 1 }).headline).toBe('1/6')
    expect(calculate('fraction', { a: 1, b: 2, c: 1, d: 3, operation: 2 }).headline).toBe('1/6')
    expect(calculate('fraction', { a: 1, b: 2, c: 1, d: 3, operation: 3 }).headline).toBe('3/2')
    // Simplification and sign handling.
    expect(calculate('fraction', { a: 2, b: 4, c: 0, d: 1, operation: 0 }).headline).toBe('1/2')
    expect(calculate('fraction', { a: 1, b: 3, c: 1, d: 2, operation: 1 }).headline).toBe('-1/6')
    expect(calculate('fraction', { a: 1, b: 2, c: -1, d: 3, operation: 3 }).headline).toBe('-3/2')
    expect(calculate('fraction', { a: 0, b: 5, c: 1, d: 2, operation: 0 }).headline).toBe('1/2')
    expect(calculate('fraction', { a: 0, b: 5, c: 0, d: 7, operation: 2 }).headline).toBe('0/1')
  })

  it('fraction: zero denominators and division by a zero fraction are clear errors', () => {
    expect(calculate('fraction', { a: 1, b: 0, c: 1, d: 3, operation: 0 }).headline).toBe('Invalid result')
    expect(calculate('fraction', { a: 1, b: 2, c: 1, d: 0, operation: 2 }).headline).toBe('Invalid result')
    expect(calculate('fraction', { a: 1, b: 2, c: 0, d: 3, operation: 3 }).headline).toBe('Invalid result')
    // Through the form, a zero denominator is also blocked by field range.
    const fraction = calculatorMap.get('fraction')!
    expect(validateFieldValues(fraction, { operation: '0', a: '1', b: '0', c: '1', d: '3' }).errors.b).toBeDefined()
  })

  it('average: comma-separated list of any reasonable length', () => {
    // Known-good: "10, 20, 30" = 20 (count 3); "5,5,5,10" = 6.25.
    const three = calculate('average', { numbers: '10, 20, 30' })
    expect(three.headline).toBe('20')
    expect(three.details.join(' ')).toContain('3 numbers')
    expect(calculate('average', { numbers: '5,5,5,10' }).headline).toBe('6.25')
    expect(calculate('average', { numbers: '42' }).headline).toBe('42')
    expect(calculate('average', { numbers: '-5, 5' }).headline).toBe('0')
    const long = Array.from({ length: 1000 }, () => '2').join(',')
    expect(calculate('average', { numbers: long }).headline).toBe('2')
  })

  it('average: empty entries and invalid numbers are clear errors, never NaN', () => {
    const average = calculatorMap.get('average')!
    for (const bad of ['1,,2', '10, 20,', ',10', '10, abc, 30', ' ', '1, ,2']) {
      const { errors } = validateFieldValues(average, { numbers: bad })
      expect(errors.numbers, `input ${JSON.stringify(bad)}`).toBeDefined()
      expect(calculate('average', { numbers: bad }).headline).not.toContain('NaN')
    }
    expect(validateFieldValues(average, { numbers: '' }).errors.numbers).toBeDefined()
    expect(calculate('average', { numbers: '1,,2' }).headline).toBe('Invalid input')
    const tooMany = Array.from({ length: 1001 }, () => '1').join(',')
    expect(validateFieldValues(average, { numbers: tooMany }).errors.numbers).toContain('1,000')
    expect(validateFieldValues(average, { numbers: '10, 20, 30' }).errors).toEqual({})
  })

  it('ratio: proportion mode is unchanged and is the default', () => {
    // Known-good: known 10 in 2:3 → 10:15.
    expect(calculate('ratio', { a: 2, b: 3, c: 10 }).headline).toBe('15')
    expect(calculate('ratio', { a: 2, b: 3, c: 10, mode: 0 }).headline).toBe('15')
    expect(calculate('ratio', { a: 2, b: 3, c: 10, mode: 0 }).details).toEqual(['Equivalent ratio: 10:15'])
  })

  it('ratio: simplify mode', () => {
    // Known-good: 4:6 → 2:3.
    expect(calculate('ratio', { a: 4, b: 6, mode: 1 }).headline).toBe('2:3')
    expect(calculate('ratio', { a: 12, b: 18, mode: 1 }).headline).toBe('2:3')
    expect(calculate('ratio', { a: 7, b: 5, mode: 1 }).headline).toBe('7:5')
    // Decimals are scaled to whole numbers first: 1.5:2 → 3:4, 0.5:0.25 → 2:1.
    expect(calculate('ratio', { a: 1.5, b: 2, mode: 1 }).headline).toBe('3:4')
    expect(calculate('ratio', { a: 0.5, b: 0.25, mode: 1 }).headline).toBe('2:1')
  })

  it('ratio: the known value is required only in scaling mode', () => {
    const ratio = calculatorMap.get('ratio')!
    expect(validateFieldValues(ratio, { mode: '1', a: '4', b: '6', c: '' }).errors).toEqual({})
    expect(validateFieldValues(ratio, { mode: '0', a: '2', b: '3', c: '' }).errors.c).toBeDefined()
    expect(validateFieldValues(ratio, { mode: '0', a: '2', b: '3', c: '10' }).errors).toEqual({})
  })

  it('body-fat: hip is required only when Female is selected', () => {
    const bodyFat = calculatorMap.get('body-fat')!
    const hip = bodyFat.fields.find((field) => field.id === 'hip')!
    expect(hip.label).toBe('Hip circumference')
    // Male with no hip measurement: valid, and the result matches the
    // worked example that used hip 0 (19.21%).
    const male = validateFieldValues(bodyFat, { waist: '90', neck: '40', hip: '', height: '175', sex: '1' })
    expect(male.errors).toEqual({})
    expect(bodyFat.calculate(male.numeric).headline).toBe('19.21% estimated body fat')
    // Female with no hip measurement: a clear required-field error.
    const female = validateFieldValues(bodyFat, { waist: '80', neck: '35', hip: '', height: '165', sex: '0' })
    expect(female.errors.hip).toBe('Enter hip circumference.')
    // Female with a hip measurement: valid.
    expect(validateFieldValues(bodyFat, { waist: '80', neck: '35', hip: '95', height: '165', sex: '0' }).errors).toEqual({})
  })
})
