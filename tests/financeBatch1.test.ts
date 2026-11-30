import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'debt-payoff',
  'credit-card-payoff',
  'personal-loan',
  'auto-loan',
  'investment-growth',
  'dividend',
  'emergency-fund',
  'net-worth',
  'rent-vs-buy',
  'inflation-impact',
] as const

const get = (id: string) => calculatorMap.get(id)!
const calculate = (id: string, values: Record<string, number>) => get(id).calculate(values)

describe('finance batch 1: registration and URLs', () => {
  it('registers all 10 new calculators', () => {
    for (const id of NEW_IDS) expect(calculatorMap.has(id)).toBe(true)
  })

  it('gives each new calculator a unique Finance-category page', () => {
    const paths = new Set<string>()
    for (const id of NEW_IDS) {
      const calculator = get(id)
      expect(calculator.category).toBe('finance')
      expect(calculator.path).toBe(`/calculators/${id}`)
      expect(calculator.name).toContain('Calculator')
      expect(calculator.description.trim().length).toBeGreaterThan(0)
      expect(calculator.related.length).toBeGreaterThanOrEqual(1)
      for (const related of calculator.related) expect(calculatorMap.has(related)).toBe(true)
      paths.add(calculator.path)
    }
    expect(paths.size).toBe(10)
    // No path or id collides with an existing calculator.
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
  })

  it('counts 99 calculators in total (64 before education batch 3 + 35 new)', () => {
    expect(calculators).toHaveLength(99)
    expect(calculators.filter((c) => c.category === 'finance')).toHaveLength(19)
    expect(calculators.filter((c) => c.category === 'health')).toHaveLength(31)
  })
})

describe('finance batch 1: debt payoff', () => {
  it('pays off $5,000 at 18% with $200/month in 32 months', () => {
    const result = calculate('debt-payoff', { balance: 5000, rate: 18, payment: 200 })
    expect(result.headline).toBe('Debt-free in 32 months')
    expect(result.details.join(' ')).toContain('Total paid: $6,313.96')
    expect(result.details.join(' ')).toContain('Total interest: $1,313.96')
  })
  it('handles 0% interest: $1,200 at $100/month takes 12 months, no interest', () => {
    const result = calculate('debt-payoff', { balance: 1200, rate: 0, payment: 100 })
    expect(result.headline).toBe('Debt-free in 12 months')
    expect(result.details.join(' ')).toContain('Total interest: $0.00')
  })
  it('rejects a payment that does not cover the monthly interest', () => {
    // $5,000 at 18% charges $75.00 of interest in the first month; $50 never clears it.
    const result = calculate('debt-payoff', { balance: 5000, rate: 18, payment: 50 })
    expect(result.headline).toBe('Invalid result')
    expect(result.details.join(' ')).toContain('does not cover')
  })
  it('requires all three fields', () => {
    const { errors } = validateFieldValues(get('debt-payoff'), { balance: '', rate: '18', payment: '200' })
    expect(errors.balance).toBe('Enter current debt balance.')
  })
})

describe('finance batch 1: credit card payoff', () => {
  it('pays off $1,000 at 24% APR with $50/month in 26 months', () => {
    // -ln(1 − 20/50) / ln(1.02) = 25.80 months, so 26 monthly payments.
    const result = calculate('credit-card-payoff', { balance: 1000, rate: 24, payment: 50 })
    expect(result.headline).toBe('Debt-free in 26 months')
    expect(result.details.join(' ')).toContain('Total paid: $1,289.87')
    expect(result.details.join(' ')).toContain('Total interest: $289.87')
  })
  it('handles 0% APR: $1,000 at $100/month takes 10 months', () => {
    const result = calculate('credit-card-payoff', { balance: 1000, rate: 0, payment: 100 })
    expect(result.headline).toBe('Debt-free in 10 months')
    expect(result.details.join(' ')).toContain('Total interest: $0.00')
  })
  it('rejects a payment below the monthly interest charge', () => {
    const result = calculate('credit-card-payoff', { balance: 1000, rate: 24, payment: 15 })
    expect(result.headline).toBe('Invalid result')
  })
})

describe('finance batch 1: personal loan', () => {
  it('charges $888.49/month on $10,000 at 12% over 1 year', () => {
    const result = calculate('personal-loan', { principal: 10000, rate: 12, years: 1 })
    expect(result.headline).toBe('$888.49 / month')
    expect(result.details.join(' ')).toContain('Total paid: $10,661.85')
    expect(result.details.join(' ')).toContain('Total interest: $661.85')
  })
  it('handles 0% interest: $12,000 over 1 year is $1,000/month', () => {
    expect(calculate('personal-loan', { principal: 12000, rate: 0, years: 1 }).headline).toBe('$1,000.00 / month')
  })
  it('is a separate calculator from the generic loan calculator', () => {
    expect(get('personal-loan').id).not.toBe('loan')
    expect(get('personal-loan').path).toBe('/calculators/personal-loan')
  })
})

describe('finance batch 1: auto loan', () => {
  it('finances $20,000 after a $5,000 down payment at 6% over 5 years', () => {
    const result = calculate('auto-loan', { price: 25000, down: 5000, rate: 6, years: 5 })
    expect(result.headline).toBe('$386.66 / month')
    expect(result.details.join(' ')).toContain('Amount financed: $20,000.00')
    expect(result.details.join(' ')).toContain('Total paid: $23,199.36')
    expect(result.details.join(' ')).toContain('Total interest: $3,199.36')
  })
  it('handles $0 down and 0% interest', () => {
    expect(calculate('auto-loan', { price: 20000, down: 0, rate: 0, years: 4 }).headline).toBe('$416.67 / month')
  })
  it('rejects a down payment that covers the full price', () => {
    const result = calculate('auto-loan', { price: 25000, down: 25000, rate: 6, years: 5 })
    expect(result.headline).toBe('Invalid result')
  })
})

describe('finance batch 1: investment growth', () => {
  it('grows $1,000 plus $100/month at 7% for 10 years (monthly compounding)', () => {
    const result = calculate('investment-growth', { principal: 1000, monthlyContribution: 100, rate: 7, years: 10, compounding: 12 })
    expect(result.headline).toBe('$19,318.14')
    expect(result.details.join(' ')).toContain('Growth: $6,318.14')
  })
  it('matches the simple check: $1,000 at 10% compounded annually for 1 year is $1,100', () => {
    const result = calculate('investment-growth', { principal: 1000, monthlyContribution: 0, rate: 10, years: 1, compounding: 1 })
    expect(result.headline).toBe('$1,100.00')
  })
  it('compounds quarterly: $5,000 plus $200/month at 8% for 5 years', () => {
    expect(calculate('investment-growth', { principal: 5000, monthlyContribution: 200, rate: 8, years: 5, compounding: 4 }).headline).toBe('$22,008.16')
  })
  it('allows a $0 start: $100/month at 10% for 10 years (monthly)', () => {
    expect(calculate('investment-growth', { principal: 0, monthlyContribution: 100, rate: 10, years: 10, compounding: 12 }).headline).toBe('$20,484.50')
  })
  it('handles 0% return: contributions only', () => {
    expect(calculate('investment-growth', { principal: 1000, monthlyContribution: 100, rate: 0, years: 5, compounding: 12 }).headline).toBe('$7,000.00')
  })
  it('offers monthly, quarterly and annual compounding', () => {
    expect(get('investment-growth').fields.find((f) => f.id === 'compounding')?.options?.map((o) => o.label)).toEqual(['Monthly', 'Quarterly', 'Annually'])
  })
})

describe('finance batch 1: dividend', () => {
  it('pays $200/year on 100 shares at $50 with a $2.00 dividend', () => {
    const result = calculate('dividend', { shares: 100, price: 50, dividend: 2 })
    expect(result.headline).toBe('$200.00 per year')
    expect(result.details.join(' ')).toContain('Dividend yield: 4%')
    expect(result.details.join(' ')).toContain('Monthly income: $16.67')
    expect(result.details.join(' ')).toContain('Total invested: $5,000.00')
  })
  it('handles a $0 dividend: no income, 0% yield', () => {
    const result = calculate('dividend', { shares: 100, price: 50, dividend: 0 })
    expect(result.headline).toBe('$0.00 per year')
    expect(result.details.join(' ')).toContain('Dividend yield: 0%')
  })
})

describe('finance batch 1: emergency fund', () => {
  it('needs $12,000 for $2,000/month over 6 months', () => {
    const result = calculate('emergency-fund', { expenses: 2000, months: 6 })
    expect(result.headline).toBe('$12,000.00')
    expect(result.details.join(' ')).toContain('Save $1,000.00 a month to reach it in 12 months')
    expect(result.details.join(' ')).toContain('Save $2,000.00 a month to reach it in 6 months')
  })
  it('works for a 3-month target', () => {
    expect(calculate('emergency-fund', { expenses: 3000, months: 3 }).headline).toBe('$9,000.00')
  })
})

describe('finance batch 1: net worth', () => {
  it('totals $285,000 of assets and $192,000 of liabilities', () => {
    const result = calculate('net-worth', { cash: 5000, investments: 20000, property: 250000, otherAssets: 10000, mortgage: 180000, loans: 10000, cards: 2000 })
    expect(result.headline).toBe('$93,000.00')
    expect(result.details.join(' ')).toContain('Total assets: $285,000.00')
    expect(result.details.join(' ')).toContain('Total liabilities: $192,000.00')
  })
  it('shows a negative net worth when liabilities exceed assets', () => {
    const result = calculate('net-worth', { cash: 1000, investments: 0, property: 0, otherAssets: 0, mortgage: 0, loans: 5000, cards: 0 })
    expect(result.headline).toBe('-$4,000.00')
    expect(result.details.join(' ')).toContain('liabilities exceed your assets')
  })
  it('allows all-zero inputs', () => {
    expect(calculate('net-worth', { cash: 0, investments: 0, property: 0, otherAssets: 0, mortgage: 0, loans: 0, cards: 0 }).headline).toBe('$0.00')
  })
})

describe('finance batch 1: rent versus buy', () => {
  it('finds buying $62,517.10 cheaper over 7 years in the worked example', () => {
    const result = calculate('rent-vs-buy', { rent: 1500, price: 250000, down: 50000, rate: 6, years: 30, stay: 7, maintenance: 1, appreciation: 3, buyCost: 2, sellCost: 6 })
    expect(result.headline).toBe('Buying costs $62,517.10 less over 7 years')
    expect(result.details.join(' ')).toContain('Total cost of renting: $126,000.00')
    expect(result.details.join(' ')).toContain('Total cost of buying: $63,482.90')
    expect(result.details.join(' ')).toContain('Monthly mortgage payment: $1,199.10')
  })
  it('finds renting $43,093.10 cheaper over a 1-year stay', () => {
    const result = calculate('rent-vs-buy', { rent: 1000, price: 400000, down: 80000, rate: 6, years: 30, stay: 1, maintenance: 1, appreciation: 0, buyCost: 2, sellCost: 6 })
    expect(result.headline).toBe('Renting costs $43,093.10 less over 1 year')
  })
  it('rejects a down payment that covers the full price', () => {
    const result = calculate('rent-vs-buy', { rent: 1500, price: 250000, down: 250000, rate: 6, years: 30, stay: 7, maintenance: 1, appreciation: 3, buyCost: 2, sellCost: 6 })
    expect(result.headline).toBe('Invalid result')
  })
})

describe('finance batch 1: inflation impact', () => {
  it('needs $134.39 in 10 years to match $100 today at 3%', () => {
    const result = calculate('inflation-impact', { principal: 100, rate: 3, years: 10 })
    expect(result.headline).toBe('You will need $134.39')
    expect(result.details.join(' ')).toContain('will then buy what $74.41 buys today')
  })
  it('handles 0% inflation: the amount does not change', () => {
    const result = calculate('inflation-impact', { principal: 100, rate: 0, years: 10 })
    expect(result.headline).toBe('You will need $100.00')
  })
  it('projects $50,000 at 2.5% over 20 years', () => {
    expect(calculate('inflation-impact', { principal: 50000, rate: 2.5, years: 20 }).headline).toBe('You will need $81,930.82')
  })
})
