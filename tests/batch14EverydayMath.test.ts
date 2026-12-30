import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'tip', 'sales-tax', 'unit-price', 'electricity-cost', 'download-time',
  'cooking-time', 'recipe-converter', 'fuel-split', 'age-difference',
  'standard-deviation', 'gcd', 'lcm', 'prime-number', 'logarithm',
  'exponent', 'factorial', 'combinations-permutations',
] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch14EverydayMath: registration and duplicates', () => {
  it('registers 17 calculators, unique across 379', () => {
    expect(calculators).toHaveLength(379)
    expect(calculators.filter((c) => c.category === 'everyday')).toHaveLength(10)
    expect(calculators.filter((c) => c.category === 'math')).toHaveLength(14)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
    }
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
})

describe('batch14EverydayMath: hand-verified samples', () => {
  it('tip', () => { expect(headline('tip', { bill: 100, tipPercent: 15, people: 5 })).toBe('$23.00 per person') })
  it('sales-tax add and extract', () => {
    expect(headline('sales-tax', { mode: 0, amount: 100, rate: 10 })).toBe('$110.00 including tax')
    expect(headline('sales-tax', { mode: 1, amount: 110, rate: 10 })).toBe('$100.00 before tax')
  })
  it('unit-price', () => { expect(headline('unit-price', { priceA: 10, quantityA: 4, priceB: 12, quantityB: 6 })).toBe('Product B is cheaper per unit') })
  it('electricity-cost', () => { expect(headline('electricity-cost', { watts: 1000, hours: 5, days: 30, price: 0.2 })).toBe('$30.00 estimated electricity cost') })
  it('download-time', () => { expect(headline('download-time', { size: 10, speed: 100, efficiency: 100 })).toBe('About 13.33 minutes to download') })
  it('cooking-time', () => { expect(headline('cooking-time', { weight: 2, rate: 50, resting: 15 })).toBe('1 hour 55 minutes total cooking time') })
  it('recipe-converter', () => { expect(headline('recipe-converter', { originalServings: 4, desiredServings: 6, amount: 200, unit: 0 })).toBe('300 grams') })
  it('fuel-split', () => { expect(headline('fuel-split', { distance: 300, consumption: 8, price: 1.5, people: 4 })).toBe('$9.00 per person') })
  it('age-difference', () => {
    expect(headline('age-difference', { dayA: 15, monthA: 1, yearA: 1990, dayB: 20, monthB: 7, yearB: 1995 })).toBe('5 years, 6 months, 5 days age difference')
  })
  it('standard-deviation population and sample', () => {
    const numbers = '2, 4, 4, 4, 5, 5, 7, 9' as unknown as number
    expect(headline('standard-deviation', { mode: 0, numbers })).toBe('2 standard deviation')
    expect(headline('standard-deviation', { mode: 1, numbers })).toBe('2.1381 standard deviation')
  })
  it('gcd and lcm', () => {
    expect(headline('gcd', { a: 48, b: 180 })).toBe('12 is the greatest common divisor')
    expect(headline('lcm', { a: 12, b: 18 })).toBe('36 is the least common multiple')
  })
  it('prime-number', () => { expect(headline('prime-number', { number: 97 })).toBe('97 is a prime number') })
  it('logarithm', () => { expect(headline('logarithm', { value: 1000, base: 10 })).toBe('log base 10 of 1,000 = 3') })
  it('exponent', () => { expect(headline('exponent', { base: 2, exponent: 10 })).toBe('2^10 = 1,024') })
  it('factorial', () => { expect(headline('factorial', { number: 5 })).toBe('5! = 120') })
  it('combinations and permutations', () => {
    expect(headline('combinations-permutations', { mode: 0, n: 10, r: 3 })).toBe('C(10, 3) = 120')
    expect(headline('combinations-permutations', { mode: 1, n: 10, r: 3 })).toBe('P(10, 3) = 720')
  })
})

describe('batch14EverydayMath: validation probing', () => {
  it('refuses zero, negative, non-integer, inverted and undefined inputs', () => {
    expect(headline('tip', { bill: 0, tipPercent: 15, people: 5 })).toBe('Invalid result')
    expect(headline('tip', { bill: 100, tipPercent: 15, people: 2.5 })).toBe('Invalid result')
    expect(headline('sales-tax', { mode: 0, amount: 100, rate: 101 })).toBe('Invalid result')
    expect(headline('unit-price', { priceA: 10, quantityA: 0, priceB: 12, quantityB: 6 })).toBe('Invalid result')
    expect(headline('electricity-cost', { watts: 1000, hours: 25, days: 30, price: 0.2 })).toBe('Invalid result')
    expect(headline('download-time', { size: 10, speed: 0, efficiency: 100 })).toBe('Invalid result')
    expect(headline('download-time', { size: 10, speed: 100, efficiency: 0 })).toBe('Invalid result')
    expect(headline('cooking-time', { weight: 0, rate: 50, resting: 15 })).toBe('Invalid result')
    expect(headline('recipe-converter', { originalServings: 0, desiredServings: 6, amount: 200, unit: 0 })).toBe('Invalid result')
    expect(headline('fuel-split', { distance: 300, consumption: 8, price: 1.5, people: 0 })).toBe('Invalid result')
    expect(headline('age-difference', { dayA: 30, monthA: 2, yearA: 1990, dayB: 20, monthB: 7, yearB: 1995 })).toBe('Invalid result')
    expect(headline('standard-deviation', { mode: 0, numbers: '5' as unknown as number })).toBe('Invalid result')
    expect(headline('standard-deviation', { mode: 0, numbers: '1,,2' as unknown as number })).toBe('Invalid result')
    expect(headline('gcd', { a: 0, b: 0 })).toBe('Invalid result')
    expect(headline('gcd', { a: 4.5, b: 6 })).toBe('Invalid result')
    expect(headline('lcm', { a: 0, b: 6 })).toBe('Invalid result')
    expect(headline('prime-number', { number: -7 })).toBe('Invalid result')
    expect(headline('prime-number', { number: 7.5 })).toBe('Invalid result')
    expect(headline('logarithm', { value: 0, base: 10 })).toBe('Invalid result')
    expect(headline('logarithm', { value: 100, base: 1 })).toBe('Invalid result')
    expect(headline('exponent', { base: 0, exponent: 0 })).toBe('Invalid result')
    expect(headline('exponent', { base: -4, exponent: 0.5 })).toBe('Invalid result')
    expect(headline('factorial', { number: -1 })).toBe('Invalid result')
    expect(headline('factorial', { number: 171 })).toBe('Invalid result')
    expect(headline('combinations-permutations', { mode: 0, n: 5, r: 6 })).toBe('Invalid result')
  })

  it('uses explicit messages for equal, zero-tip, same-birthday and non-prime cases', () => {
    expect(headline('unit-price', { priceA: 10, quantityA: 5, priceB: 12, quantityB: 6 })).toBe('Both products have the same unit price')
    expect(headline('age-difference', { dayA: 1, monthA: 1, yearA: 2000, dayB: 1, monthB: 1, yearB: 2000 })).toBe('Same date of birth — no age difference')
    expect(headline('prime-number', { number: 1 })).toBe('1 is not a prime number')
    expect(headline('prime-number', { number: 91 })).toBe('91 is not a prime number')
    expect(headline('factorial', { number: 0 })).toBe('0! = 1')
    expect(headline('combinations-permutations', { mode: 0, n: 10, r: 0 })).toBe('C(10, 0) = 1')
  })
})
