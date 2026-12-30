import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { categories, visibleCategories } from '../src/data/categories'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = ["retirement-income","retirement-age","early-retirement","fire","coast-fire","lean-fire","fat-fire","barista-fire","pension","annuity","pension-lump-sum","retirement-withdrawal","safe-withdrawal-rate","retirement-inflation","retirement-tax","retirement-healthcare-cost","retirement-budget","retirement-income-gap","retirement-contribution","retirement-portfolio","retirement-longevity"] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch 10 retirement: registration, duplicates and URLs', () => {
  it('registers all 21 roadmap retirement calculators with unique ids, names and paths across 390', () => {
    expect(NEW_IDS).toHaveLength(21)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
      expect(get(id).category).toBe('retirement')
    }
    // The pre-existing general Retirement Calculator stays, distinct from the new tools.
    expect(calculatorMap.has('retirement')).toBe(true)
    expect(get('retirement').category).toBe('finance')
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.name)).size).toBe(calculators.length)
  })
  it('counts 390 calculators (362 before batches 14-15 + 28 new), 21 in Retirement', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'retirement')).toHaveLength(21)
    expect(categories.some((c) => c.id === 'retirement')).toBe(true)
    expect(visibleCategories(calculators).some((c) => c.id === 'retirement')).toBe(true)
  })
  it('near-duplicates are differentiated from existing Finance tools', () => {
    expect(get('retirement-income').calculate({ pot: 500000, rate: 4, pension: 12000, other: 0 }).details.join(' ')).toMatch(/Safe Withdrawal Rate Calculator/)
    expect(get('retirement-contribution').calculate({ savings: 50000, monthly: 500, employer: 250, years: 20, returnRate: 6 }).details.join(' ')).toMatch(/general Retirement Calculator/)
    expect(get('retirement-inflation').calculate({ spending: 40000, inflation: 3, years: 20 }).details.join(' ')).toMatch(/Inflation Impact Calculator/)
    expect(get('retirement-budget').calculate({ pension: 2000, other: 500, essential: 1800, discretionary: 400 }).details.join(' ')).toMatch(/Monthly Budget Calculator/)
    expect(get('lean-fire').calculate({ expenses: 25000, rate: 4, savings: 100000 }).details.join(' ')).toMatch(/Fat FIRE Calculator/)
  })
  it('every retirement calculator states estimates / not financial advice', () => {
    const samples: Record<string, Record<string, number>> = {
      'retirement-income': { pot: 500000, rate: 4, pension: 12000, other: 0 },
      'fire': { expenses: 40000, rate: 4, savings: 250000 },
      'pension': { salary: 60000, years: 30, accrual: 1.5 },
      'annuity': { lumpSum: 100000, rate: 5, years: 20 },
      'safe-withdrawal-rate': { pot: 750000, rate: 4 },
    }
    for (const [id, values] of Object.entries(samples)) {
      expect(get(id).calculate(values).details.join(' ')).toMatch(/not financial advice/i)
      expect(get(id).explanation).toMatch(/not financial advice/i)
    }
  })
})

describe('batch 10 retirement: calculations (hand-verified)', () => {
  it('retirement-income', () => { expect(headline('retirement-income', { pot: 500000, rate: 4, pension: 12000, other: 0 })).toBe('$32,000.00 estimated annual retirement income') })
  it('retirement-age', () => { expect(headline('retirement-age', { currentAge: 40, targetAge: 65 })).toBe('25 years until retirement') })
  it('early-retirement', () => { expect(headline('early-retirement', { currentAge: 35, targetAge: 50, spending: 40000, rate: 4 })).toBe('$1,000,000.00 pot needed to retire at 50') })
  it('fire', () => { expect(headline('fire', { expenses: 40000, rate: 4, savings: 250000 })).toBe('$1,000,000.00 FIRE number') })
  it('coast-fire', () => { expect(headline('coast-fire', { savings: 100000, years: 20, returnRate: 7, target: 1000000 })).toBe('$386,968.45 projected pot with no more contributions') })
  it('lean-fire', () => { expect(headline('lean-fire', { expenses: 25000, rate: 4, savings: 100000 })).toBe('$625,000.00 lean FIRE number') })
  it('fat-fire', () => { expect(headline('fat-fire', { expenses: 100000, rate: 4, savings: 500000 })).toBe('$2,500,000.00 fat FIRE number') })
  it('barista-fire and covered spending', () => {
    expect(headline('barista-fire', { expenses: 40000, partTime: 15000, rate: 4, savings: 200000 })).toBe('$625,000.00 barista FIRE number')
    expect(headline('barista-fire', { expenses: 30000, partTime: 30000, rate: 4, savings: 0 })).toBe('Part-time income covers all spending in these figures')
  })
  it('pension', () => { expect(headline('pension', { salary: 60000, years: 30, accrual: 1.5 })).toBe('$27,000.00 estimated annual pension') })
  it('annuity and zero rate', () => {
    expect(headline('annuity', { lumpSum: 100000, rate: 5, years: 20 })).toBe('$8,024.26 estimated annual annuity payment')
    expect(headline('annuity', { lumpSum: 100000, rate: 0, years: 20 })).toBe('$5,000.00 estimated annual annuity payment')
  })
  it('pension-lump-sum', () => { expect(headline('pension-lump-sum', { pension: 20000, percent: 25, factor: 20 })).toBe('$100,000.00 estimated pension lump sum') })
  it('retirement-withdrawal and growth-covered', () => {
    expect(headline('retirement-withdrawal', { pot: 300000, monthly: 2000, returnRate: 4 })).toBe('About 17.4 years of withdrawals')
    expect(headline('retirement-withdrawal', { pot: 500000, monthly: 2000, returnRate: 5 })).toBe('Withdrawals are covered by assumed growth')
    expect(headline('retirement-withdrawal', { pot: 240000, monthly: 2000, returnRate: 0 })).toBe('About 10 years of withdrawals')
  })
  it('safe-withdrawal-rate', () => { expect(headline('safe-withdrawal-rate', { pot: 750000, rate: 4 })).toBe('$30,000.00 annual withdrawal at 4%') })
  it('retirement-inflation', () => { expect(headline('retirement-inflation', { spending: 40000, inflation: 3, years: 20 })).toBe('$72,244.45 a year needed in 20 years') })
  it('retirement-tax and within allowance', () => {
    expect(headline('retirement-tax', { income: 40000, allowance: 12570, rate: 20 })).toBe('$34,514.00 estimated net retirement income')
    expect(headline('retirement-tax', { income: 10000, allowance: 12570, rate: 20 })).toBe('$10,000.00 estimated net retirement income')
  })
  it('retirement-healthcare-cost', () => { expect(headline('retirement-healthcare-cost', { annualCost: 6000, years: 20, inflation: 3 })).toBe('$161,222.25 estimated healthcare costs over 20 years') })
  it('retirement-budget surplus, shortfall and exact', () => {
    expect(headline('retirement-budget', { pension: 2000, other: 500, essential: 1800, discretionary: 400 })).toBe('$300.00 monthly surplus')
    expect(headline('retirement-budget', { pension: 1500, other: 0, essential: 1800, discretionary: 400 })).toBe('$700.00 monthly shortfall')
    expect(headline('retirement-budget', { pension: 2000, other: 0, essential: 1600, discretionary: 400 })).toBe('$0.00 monthly surplus')
  })
  it('retirement-income-gap and no gap', () => {
    expect(headline('retirement-income-gap', { desired: 45000, pension: 15000, other: 5000, rate: 4 })).toBe('$25,000.00 annual income gap')
    expect(headline('retirement-income-gap', { desired: 20000, pension: 15000, other: 5000, rate: 4 })).toBe('No retirement income gap on these figures')
  })
  it('retirement-contribution', () => { expect(headline('retirement-contribution', { savings: 50000, monthly: 500, employer: 250, years: 20, returnRate: 6 })).toBe('$512,040.90 projected retirement pot') })
  it('retirement-portfolio', () => { expect(headline('retirement-portfolio', { pot: 500000, stocks: 60, bonds: 30, cash: 10, stockReturn: 7, bondReturn: 3, cashReturn: 1 })).toBe('5.2% weighted assumed return') })
  it('retirement-longevity', () => { expect(headline('retirement-longevity', { currentAge: 40, retirementAge: 65, lifeExpectancy: 90 })).toBe('25 years in retirement to plan for') })

  it('invalid, zero, inverted and impossible inputs are refused, never misleading zero results', () => {
    expect(headline('retirement-income', { pot: 0, rate: 4, pension: 0, other: 0 })).toBe('No retirement income in these figures')
    expect(headline('retirement-age', { currentAge: 65, targetAge: 65 })).toBe('Invalid result')
    expect(headline('retirement-age', { currentAge: 70, targetAge: 65 })).toBe('Invalid result')
    expect(headline('early-retirement', { currentAge: 35, targetAge: 50, spending: 40000, rate: 0 })).toBe('Invalid result')
    expect(headline('fire', { expenses: 0, rate: 4, savings: 0 })).toBe('Invalid result')
    expect(headline('coast-fire', { savings: 100000, years: 0, returnRate: 7, target: 1000000 })).toBe('Invalid result')
    expect(headline('pension', { salary: 60000, years: 40, accrual: 3 })).toBe('Invalid result')
    expect(headline('annuity', { lumpSum: 0, rate: 5, years: 20 })).toBe('Invalid result')
    expect(headline('pension-lump-sum', { pension: 20000, percent: 100, factor: 20 })).toBe('Invalid result')
    expect(headline('pension-lump-sum', { pension: 20000, percent: 0, factor: 20 })).toBe('Invalid result')
    expect(headline('retirement-withdrawal', { pot: 300000, monthly: 0, returnRate: 4 })).toBe('Invalid result')
    expect(headline('safe-withdrawal-rate', { pot: 750000, rate: 0 })).toBe('Invalid result')
    expect(headline('retirement-inflation', { spending: 40000, inflation: 3, years: 0 })).toBe('Invalid result')
    expect(headline('retirement-tax', { income: -1, allowance: 0, rate: 20 })).toBe('Invalid result')
    expect(headline('retirement-healthcare-cost', { annualCost: 0, years: 20, inflation: 3 })).toBe('Invalid result')
    expect(headline('retirement-budget', { pension: -1, other: 0, essential: 0, discretionary: 0 })).toBe('Invalid result')
    expect(headline('retirement-income-gap', { desired: 45000, pension: 0, other: 0, rate: 0 })).toBe('Invalid result')
    expect(headline('retirement-contribution', { savings: 0, monthly: 0, employer: 0, years: 20, returnRate: 6 })).toBe('Invalid result')
    expect(headline('retirement-portfolio', { pot: 500000, stocks: 60, bonds: 30, cash: 20, stockReturn: 7, bondReturn: 3, cashReturn: 1 })).toBe('Invalid result')
    expect(headline('retirement-longevity', { currentAge: 40, retirementAge: 65, lifeExpectancy: 65 })).toBe('Invalid result')
    expect(headline('retirement-longevity', { currentAge: 70, retirementAge: 65, lifeExpectancy: 90 })).toBe('Invalid result')
    expect(headline('fire', { expenses: Number.NaN, rate: 4, savings: 0 })).toBe('Invalid result')
  })
  it('empty and non-numeric field values are blocked by field validation', () => {
    const errors = validateFieldValues(get('fire'), { expenses: '', rate: 'abc', savings: '0' }).errors
    expect(Object.keys(errors).length).toBeGreaterThan(0)
    expect(validateFieldValues(get('fire'), { expenses: '40000', rate: '4', savings: '250000' }).errors).toEqual({})
  })
})
