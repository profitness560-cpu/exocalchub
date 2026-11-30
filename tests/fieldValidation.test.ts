import { describe, expect, it } from 'vitest'
import { calculatorMap, type Calculator } from '../src/data/calculators'
import { buildShareUrl, parseSharedValues } from '../src/lib/shareUrl'
import { validateFieldValues } from '../src/lib/fieldValidation'

const bmr = calculatorMap.get('bmr')!
const vat = calculatorMap.get('vat')!
const length = calculatorMap.get('length')!

// A synthetic calculator whose select options are non-contiguous (0 and 2):
// the value 1 sits inside min/max but is not a permitted option.
const gapped = {
  id: 'gapped',
  fields: [
    {
      id: 'choice',
      label: 'Choice',
      type: 'select',
      options: [
        { value: 0, label: 'Zero' },
        { value: 2, label: 'Two' },
      ],
      // max covers the largest option, so only the membership check can
      // reject 1 — that is what this fixture isolates.
      min: 0,
      max: 2,
    },
  ],
} as unknown as Calculator

describe('shared-link select validation', () => {
  it('accepts a valid select option', () => {
    expect(validateFieldValues(bmr, { weight: '70', height: '175', age: '30', sex: '1' }).errors).toEqual({})
    expect(validateFieldValues(bmr, { weight: '70', height: '175', age: '30', sex: '1' }).numeric.sex).toBe(1)
    expect(validateFieldValues(bmr, { weight: '70', height: '175', age: '30', sex: '0' }).errors).toEqual({})
    expect(validateFieldValues(vat, { mode: '1', principal: '120', rate: '20' }).errors).toEqual({})
  })

  it('rejects a numeric value that is not a permitted option', () => {
    // 2 is numeric, but sex only permits 0 and 1.
    expect(validateFieldValues(bmr, { weight: '70', height: '175', age: '30', sex: '2' }).errors.sex).toBe('Select a valid option.')
    expect(validateFieldValues(vat, { mode: '2', principal: '100', rate: '20' }).errors.mode).toBe('Select a valid option.')
    expect(validateFieldValues(length, { value: '10', unit: '2' }).errors.unit).toBe('Select a valid option.')
  })

  it('rejects an unknown (non-numeric) option value', () => {
    expect(validateFieldValues(bmr, { weight: '70', height: '175', age: '30', sex: 'banana' }).errors.sex).toBe('Enter a valid number.')
    expect(validateFieldValues(vat, { mode: 'banana', principal: '100', rate: '20' }).errors.mode).toBe('Enter a valid number.')
  })

  it('rejects a value that is in range but not an option', () => {
    // 1 is inside min 0 / max 1, but the options are only 0 and 2.
    expect(validateFieldValues(gapped, { choice: '1' }).errors.choice).toBe('Select a valid option.')
    expect(validateFieldValues(gapped, { choice: '2' }).errors).toEqual({})
    expect(validateFieldValues(gapped, { choice: '0' }).errors).toEqual({})
    // The real fractional hole: unit=0.5 is in range 0–1 but is not an
    // option, and would previously have been treated as truthy (unit 1).
    expect(validateFieldValues(length, { value: '10', unit: '0.5' }).errors.unit).toBe('Select a valid option.')
  })

  it('round-trips a valid shared link that includes a select field', () => {
    const values = { weight: '70', height: '175', age: '30', sex: '1' }
    const url = buildShareUrl(bmr, values)
    const parsed = parseSharedValues(new URL(url).search, bmr)
    expect(parsed).toEqual(values)
    const { numeric, errors } = validateFieldValues(bmr, parsed!)
    expect(errors).toEqual({})
    expect(numeric).toEqual({ weight: 70, height: 175, age: 30, sex: 1 })
    // VAT remove-mode round trip.
    const vatValues = { mode: '1', principal: '120', rate: '20' }
    const vatUrl = buildShareUrl(vat, vatValues)
    const vatParsed = parseSharedValues(new URL(vatUrl).search, vat)
    expect(validateFieldValues(vat, vatParsed!).errors).toEqual({})
  })

  it('ignores malformed or unexpected URL parameters', () => {
    const loan = calculatorMap.get('loan')!
    // Unknown parameters are dropped; empty values are dropped.
    expect(parseSharedValues('?principal=10000&foo=bar&rate=12&years=1&principal=', loan)).toEqual({
      principal: '10000',
      rate: '12',
      years: '1',
    })
    // A script-looking value is parsed as a plain string, then rejected
    // by validation as a non-number — it can never become a result.
    const parsed = parseSharedValues('?principal=%3Cscript%3E&rate=12&years=1', loan)!
    expect(parsed.principal).toBe('<script>')
    expect(validateFieldValues(loan, parsed).errors.principal).toBe('Enter a valid number.')
    // No usable parameters at all.
    expect(parseSharedValues('???', loan)).toBeNull()
    expect(parseSharedValues('?foo=bar&result=999', loan)).toBeNull()
    // Incomplete parameters parse, but validation rejects them, so a
    // shared link missing a required field restores nothing.
    const partial = parseSharedValues('?principal=10000&rate=12', loan)!
    expect(validateFieldValues(loan, partial).errors.years).toBeDefined()
  })
})

describe('select-field validation: option values are data, not indexes', () => {
  // Regression: the select helper used to set max = options.length − 1 (an
  // index bound) and the validator compared option VALUES against it, so
  // any dropdown whose option values exceeded the option count rejected
  // valid selections with "Must be no more than N." Five calculators were
  // affected. Every option below used to fail except the ones noted.
  const investmentGrowth = calculatorMap.get('investment-growth')!
  const targetHeartRate = calculatorMap.get('target-heart-rate')!
  const sleepCycles = calculatorMap.get('sleep-cycles')!
  const metMinutes = calculatorMap.get('met-minutes')!
  const caloriesBurned = calculatorMap.get('calories-burned')!

  const validateAndCalculate = (calculator: Calculator, values: Record<string, string>) => {
    const { numeric, errors } = validateFieldValues(calculator, values)
    expect(errors).toEqual({})
    return calculator.calculate(numeric)
  }

  it('accepts every compounding option on Investment Growth, including values above the option count', () => {
    const base = { principal: '1000', monthlyContribution: '100', rate: '7', years: '10' }
    // 3 options; Monthly (12) and Quarterly (4) both exceed the old index
    // bound of 2, so both used to fail with "Must be no more than 2."
    for (const compounding of ['12', '4', '1']) {
      const { numeric, errors } = validateFieldValues(investmentGrowth, { ...base, compounding })
      expect(errors).toEqual({})
      expect(numeric.compounding).toBe(Number(compounding))
    }
  })

  it('accepts every intensity option on Target Heart Rate', () => {
    // 5 options, values 50–85 — all exceed the old index bound of 4, so
    // the calculator could never produce a result.
    for (const intensity of ['50', '60', '70', '80', '85']) {
      const { numeric, errors } = validateFieldValues(targetHeartRate, { age: '40', resting: '60', intensity })
      expect(errors).toEqual({})
      expect(numeric.intensity).toBe(Number(intensity))
    }
  })

  it('accepts every cycle option on Sleep Cycles', () => {
    // 3 options, values 4–6 — all exceed the old index bound of 2, so the
    // calculator could never produce a result.
    for (const cycles of ['4', '5', '6']) {
      const { numeric, errors } = validateFieldValues(sleepCycles, { wakeHour: '7', wakeMinute: '0', cycles })
      expect(errors).toEqual({})
      expect(numeric.cycles).toBe(Number(cycles))
    }
  })

  it('accepts every activity option on MET Minutes, including the default', () => {
    // 3 options, values 3.3/6/9.8 — all exceed the old index bound of 2,
    // so even the default could never produce a result.
    for (const activity of ['3.3', '6', '9.8']) {
      const { numeric, errors } = validateFieldValues(metMinutes, { activity, minutes: '30', days: '5' })
      expect(errors).toEqual({})
      expect(numeric.activity).toBe(Number(activity))
    }
  })

  it('accepts every activity option on Calories Burned, not just the default', () => {
    // 5 options; only Walking (3.5) was within the old index bound of 4.
    // Running, Cycling, Swimming and Weight training all used to fail.
    for (const activity of ['3.5', '9.8', '7.5', '8', '6']) {
      const { numeric, errors } = validateFieldValues(caloriesBurned, { activity, weight: '70', duration: '30' })
      expect(errors).toEqual({})
      expect(numeric.activity).toBe(Number(activity))
    }
  })

  it('calculates the worked example for Investment Growth with monthly compounding', () => {
    // The page's own worked example uses monthly compounding and claims
    // $19,318.14 — it could not be reproduced on the live page before.
    const monthly = validateAndCalculate(investmentGrowth, { principal: '1000', monthlyContribution: '100', rate: '7', years: '10', compounding: '12' })
    expect(monthly.headline).toBe('$19,318.14')
    const quarterly = validateAndCalculate(investmentGrowth, { principal: '5000', monthlyContribution: '200', rate: '8', years: '5', compounding: '4' })
    expect(quarterly.headline).toBe('$22,008.16')
    const annually = validateAndCalculate(investmentGrowth, { principal: '1000', monthlyContribution: '0', rate: '10', years: '1', compounding: '1' })
    expect(annually.headline).toBe('$1,100.00')
  })

  it('calculates a target heart rate for every intensity', () => {
    const result = validateAndCalculate(targetHeartRate, { age: '40', resting: '60', intensity: '70' })
    expect(result.headline).toBe('144 bpm')
    expect(result.details.join(' ')).toContain('Heart rate reserve: 120 bpm')
  })

  it('calculates a bedtime for every sleep-cycle option', () => {
    expect(validateAndCalculate(sleepCycles, { wakeHour: '7', wakeMinute: '0', cycles: '5' }).headline).toBe('11:15 PM')
    expect(validateAndCalculate(sleepCycles, { wakeHour: '7', wakeMinute: '0', cycles: '6' }).headline).toBe('9:45 PM')
    expect(validateAndCalculate(sleepCycles, { wakeHour: '7', wakeMinute: '0', cycles: '4' }).headline).toBe('12:45 AM')
  })

  it('calculates MET-minutes for every activity option', () => {
    expect(validateAndCalculate(metMinutes, { activity: '3.3', minutes: '30', days: '5' }).headline).toBe('495 MET-minutes/week')
    expect(validateAndCalculate(metMinutes, { activity: '9.8', minutes: '30', days: '3' }).headline).toBe('882 MET-minutes/week')
    expect(validateAndCalculate(metMinutes, { activity: '6', minutes: '30', days: '5' }).headline).toBe('900 MET-minutes/week')
  })

  it('calculates calories burned for every activity option', () => {
    expect(validateAndCalculate(caloriesBurned, { activity: '9.8', weight: '70', duration: '30' }).headline).toBe('343 kcal')
    expect(validateAndCalculate(caloriesBurned, { activity: '3.5', weight: '70', duration: '30' }).headline).toBe('123 kcal')
  })

  it('still rejects genuinely invalid selections on the affected dropdowns', () => {
    // Numeric but not an option — including values inside the old index
    // range, which the membership check (not min/max) must reject.
    expect(validateFieldValues(investmentGrowth, { principal: '1000', monthlyContribution: '100', rate: '7', years: '10', compounding: '2' }).errors.compounding).toBe('Select a valid option.')
    expect(validateFieldValues(targetHeartRate, { age: '40', resting: '60', intensity: '55' }).errors.intensity).toBe('Select a valid option.')
    expect(validateFieldValues(sleepCycles, { wakeHour: '7', wakeMinute: '0', cycles: '7' }).errors.cycles).toBe('Select a valid option.')
    expect(validateFieldValues(metMinutes, { activity: '5', minutes: '30', days: '5' }).errors.activity).toBe('Select a valid option.')
    expect(validateFieldValues(caloriesBurned, { activity: '4', weight: '70', duration: '30' }).errors.activity).toBe('Select a valid option.')
    // Non-numeric and empty are still rejected.
    expect(validateFieldValues(investmentGrowth, { principal: '1000', monthlyContribution: '100', rate: '7', years: '10', compounding: 'banana' }).errors.compounding).toBe('Enter a valid number.')
    expect(validateFieldValues(investmentGrowth, { principal: '1000', monthlyContribution: '100', rate: '7', years: '10', compounding: '' }).errors.compounding).toBe('Enter compounding.')
  })

  it('keeps previously working selects working', () => {
    const protein = calculatorMap.get('protein-intake')!
    expect(validateFieldValues(protein, { weight: '80', goal: '2' }).errors).toEqual({})
    expect(validateFieldValues(protein, { weight: '80', goal: '0.8' }).errors).toEqual({})
    const muscleGain = calculatorMap.get('muscle-gain-rate')!
    expect(validateFieldValues(muscleGain, { weight: '70', experience: '0.375' }).errors).toEqual({})
    expect(validateFieldValues(vat, { mode: '1', principal: '120', rate: '20' }).errors).toEqual({})
  })
})
