import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { categories, visibleCategories } from '../src/data/categories'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'business-startup-cost', 'business-valuation', 'revenue', 'recurring-revenue',
  'customer-acquisition-cost', 'customer-lifetime-value', 'customer-churn',
  'conversion-rate', 'sales-commission', 'sales-target', 'sales-revenue-growth',
  'employee-cost', 'payroll', 'overtime-pay', 'employee-turnover',
  'inventory-turnover', 'stock-reorder', 'safety-stock',
  'economic-order-quantity', 'gross-margin', 'net-margin', 'operating-margin',
  'contribution-margin', 'operating-expense', 'invoice', 'wholesale-pricing',
  'retail-pricing', 'product-pricing', 'marketplace-fee', 'ecommerce-profit',
  'advertising-roi',
] as const

const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch 6 business: registration and URLs', () => {
  it('registers all 31 roadmap business calculators with unique paths', () => {
    expect(NEW_IDS).toHaveLength(31)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
      expect(get(id).category).toBe('business')
    }
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
  })

  it('counts 390 calculators (362 before batches 14-15 + 28 new), 31 in Business', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'business')).toHaveLength(31)
    expect(categories.some((c) => c.id === 'business')).toBe(true)
    expect(visibleCategories(calculators).some((c) => c.id === 'business')).toBe(true)
  })

  it('business results are labelled estimates with assumptions, no guaranteed outcomes', () => {
    for (const id of NEW_IDS) {
      expect(get(id).explanation).toMatch(/estimates for planning/i)
      expect(get(id).explanation).not.toMatch(/(?<!does not )guarantee[sd]? (profit|returns)/i)
    }
    expect(get('business-valuation').explanation).toMatch(/does not guarantee|not guarantee/i)
  })
})

describe('batch 6 business: calculations (hand-verified)', () => {
  // Each expected value below was calculated by hand from the example inputs.
  it('startup cost: 10,000 + 2,000 x 6 = 22,000', () => {
    expect(headline('business-startup-cost', { oneTime: 10000, monthly: 2000, months: 6 })).toBe('$22,000.00 total startup funding')
  })
  it('valuation earnings: 50,000 x 3 = 150,000; asset: 200,000 - 50,000 = 150,000', () => {
    expect(headline('business-valuation', { method: 1, annualProfit: 50000, multiple: 3, assets: 0, liabilities: 0 })).toBe('$150,000.00 estimated value')
    expect(headline('business-valuation', { method: 2, annualProfit: 0, multiple: 0, assets: 200000, liabilities: 50000 })).toBe('$150,000.00 estimated value')
  })
  it('revenue: 25 x 400 = 10,000 gross, less 10% = 9,000 net', () => {
    const r = get('revenue').calculate({ price: 25, units: 400, discount: 10 })
    expect(r.headline).toBe('$9,000.00 net revenue')
    expect(r.details.join(' ')).toContain('$10,000.00')
  })
  it('recurring revenue: 200 x 30 = 6,000 MRR, 72,000 ARR', () => {
    const r = get('recurring-revenue').calculate({ customers: 200, price: 30 })
    expect(r.headline).toBe('$6,000.00 MRR')
    expect(r.details.join(' ')).toContain('$72,000.00')
  })
  it('CAC: (8,000 + 2,000) / 250 = 40', () => {
    expect(headline('customer-acquisition-cost', { marketing: 8000, sales: 2000, customers: 250 })).toBe('$40.00 per new customer')
  })
  it('CLV: 50 x 4 x 3 = 600 revenue, 40% margin = 240', () => {
    expect(headline('customer-lifetime-value', { purchase: 50, frequency: 4, years: 3, margin: 40 })).toBe('$240.00 profit lifetime value')
  })
  it('churn: 50 / 1,000 = 5%, 950 retained', () => {
    const r = get('customer-churn').calculate({ start: 1000, lost: 50 })
    expect(r.headline).toBe('5% churn rate')
    expect(r.details.join(' ')).toContain('950')
  })
  it('conversion rate: 150 / 5,000 = 3%', () => {
    expect(headline('conversion-rate', { visitors: 5000, conversions: 150 })).toBe('3% conversion rate')
  })
  it('commission: 50,000 x 5% = 2,500, total pay 3,500', () => {
    const r = get('sales-commission').calculate({ sales: 50000, rate: 5, base: 1000 })
    expect(r.headline).toBe('$2,500.00 commission')
    expect(r.details.join(' ')).toContain('$3,500.00')
  })
  it('sales target: 100,000 - 65,000 = 35,000, 3,500/day over 10 days', () => {
    const r = get('sales-target').calculate({ target: 100000, achieved: 65000, days: 10 })
    expect(r.headline).toBe('$35,000.00 still to sell')
    expect(r.details.join(' ')).toContain('65%')
    expect(r.details.join(' ')).toContain('$3,500.00')
  })
  it('growth: (100,000 - 80,000) / 80,000 = 25%', () => {
    expect(headline('sales-revenue-growth', { previous: 80000, current: 100000 })).toBe('25% growth')
  })
  it('employee cost: 60,000 + 20% + 6,000 = 78,000', () => {
    expect(headline('employee-cost', { salary: 60000, benefits: 20, overhead: 6000 })).toBe('$78,000.00 per year')
  })
  it('payroll: 10 x 3,000 x 1.15 = 34,500 monthly', () => {
    const r = get('payroll').calculate({ employees: 10, gross: 3000, employer: 15 })
    expect(r.headline).toBe('$34,500.00 monthly payroll')
    expect(r.details.join(' ')).toContain('$414,000.00')
  })
  it('overtime: 20 x 40 + 20 x 1.5 x 5 = 950', () => {
    expect(headline('overtime-pay', { rate: 20, regular: 40, overtime: 5, multiplier: 1.5 })).toBe('$950.00 total pay')
  })
  it('employee turnover: 12 / 80 = 15%', () => {
    expect(headline('employee-turnover', { leavers: 12, average: 80 })).toBe('15% turnover rate')
  })
  it('inventory turnover: 500,000 / 100,000 = 5, 73 days', () => {
    const r = get('inventory-turnover').calculate({ cogs: 500000, inventory: 100000 })
    expect(r.headline).toBe('5 times per year')
    expect(r.details.join(' ')).toContain('73 days')
  })
  it('reorder point: 20 x 7 + 50 = 190', () => {
    expect(headline('stock-reorder', { daily: 20, lead: 7, safety: 50 })).toBe('Reorder at 190 units')
  })
  it('safety stock: 30 x 10 - 20 x 7 = 160', () => {
    expect(headline('safety-stock', { maxDaily: 30, avgDaily: 20, maxLead: 10, avgLead: 7 })).toBe('160 units safety stock')
  })
  it('EOQ: sqrt(2 x 10,000 x 50 / 2) = sqrt(500,000) = 707.1', () => {
    expect(headline('economic-order-quantity', { demand: 10000, orderCost: 50, holding: 2 })).toBe('707 units per order')
  })
  it('gross margin: (100,000 - 60,000) / 100,000 = 40%', () => {
    expect(headline('gross-margin', { revenue: 100000, cogs: 60000 })).toBe('40% gross margin')
  })
  it('net margin: 12,000 / 100,000 = 12%', () => {
    expect(headline('net-margin', { revenue: 100000, netProfit: 12000 })).toBe('12% net margin')
  })
  it('operating margin: 18,000 / 100,000 = 18%', () => {
    expect(headline('operating-margin', { revenue: 100000, operatingIncome: 18000 })).toBe('18% operating margin')
  })
  it('contribution: 50 - 30 = 20 per unit, 40%, 20,000 total', () => {
    const r = get('contribution-margin').calculate({ price: 50, variable: 30, units: 1000 })
    expect(r.headline).toBe('$20.00 contribution per unit')
    expect(r.details.join(' ')).toContain('40%')
    expect(r.details.join(' ')).toContain('$20,000.00')
  })
  it('operating expense: 2,000+8,000+500+1,000+500 = 12,000 monthly', () => {
    const r = get('operating-expense').calculate({ rent: 2000, salaries: 8000, utilities: 500, marketing: 1000, other: 500 })
    expect(r.headline).toBe('$12,000.00 per month')
    expect(r.details.join(' ')).toContain('$144,000.00')
  })
  it('invoice: 10 x 100 = 1,000, less 10% = 900, plus 10% tax = 990', () => {
    expect(headline('invoice', { quantity: 10, unitPrice: 100, discount: 10, tax: 10 })).toBe('$990.00 invoice total')
  })
  it('wholesale pricing: 40 / (1 - 50%) = 80', () => {
    expect(headline('wholesale-pricing', { cost: 40, margin: 50 })).toBe('$80.00 wholesale price')
  })
  it('retail pricing: 40 x (1 + 100%) = 80, margin 50%', () => {
    const r = get('retail-pricing').calculate({ cost: 40, markup: 100 })
    expect(r.headline).toBe('$80.00 retail price')
    expect(r.details.join(' ')).toContain('50%')
  })
  it('product pricing: break-even 30 + 10,000/1,000 = 40, target 40 / 0.8 = 50', () => {
    const r = get('product-pricing').calculate({ unitCost: 30, fixed: 10000, units: 1000, margin: 20 })
    expect(r.headline).toBe('$50.00 target price')
    expect(r.details.join(' ')).toContain('$40.00')
  })
  it('marketplace fee: 100 - 15 - 0.30 = 84.70', () => {
    expect(headline('marketplace-fee', { price: 100, feeRate: 15, fixedFee: 0.3 })).toBe('$84.70 net proceeds')
  })
  it('e-commerce profit: 50 - 20 - 5 - 7.50 - 5 = 12.50, x200 = 2,500', () => {
    const r = get('ecommerce-profit').calculate({ price: 50, productCost: 20, shipping: 5, feeRate: 15, adCost: 5, units: 200 })
    expect(r.headline).toBe('$12.50 profit per order')
    expect(r.details.join(' ')).toContain('$2,500.00')
  })
  it('advertising ROI: GP 2,000, (2,000-1,000)/1,000 = 100%, ROAS 5x', () => {
    const r = get('advertising-roi').calculate({ spend: 1000, revenue: 5000, margin: 40 })
    expect(r.headline).toBe('100% advertising ROI')
    expect(r.details.join(' ')).toContain('5×')
  })
})

describe('batch 6 business: validation', () => {
  it('valuation earnings mode requires profit and multiple only', () => {
    const calc = get('business-valuation')
    const ok = validateFieldValues(calc, { method: '1', annualProfit: '50000', multiple: '3', assets: '', liabilities: '' })
    expect(ok.errors).toEqual({})
    expect(ok.numeric.assets).toBe(0)
    const missing = validateFieldValues(calc, { method: '1', annualProfit: '', multiple: '', assets: '200000', liabilities: '50000' })
    expect(missing.errors.annualProfit).toBeTruthy()
    expect(missing.errors.multiple).toBeTruthy()
    expect(missing.errors.assets).toBeUndefined()
  })

  it('valuation asset mode requires assets and liabilities only, ignores stray earnings inputs', () => {
    const calc = get('business-valuation')
    const ok = validateFieldValues(calc, { method: '2', annualProfit: '999', multiple: '9', assets: '200000', liabilities: '50000' })
    expect(ok.errors).toEqual({})
    expect(ok.numeric.annualProfit).toBe(0)
    expect(ok.numeric.multiple).toBe(0)
    const missing = validateFieldValues(calc, { method: '2', annualProfit: '50000', multiple: '3', assets: '', liabilities: '' })
    expect(missing.errors.assets).toBeTruthy()
    expect(missing.errors.liabilities).toBeTruthy()
    expect(missing.errors.annualProfit).toBeUndefined()
  })

  it('select fields validate by membership (valuation method, overtime multiplier)', () => {
    expect(validateFieldValues(get('business-valuation'), { method: '3', annualProfit: '1', multiple: '1', assets: '1', liabilities: '1' }).errors.method).toBeTruthy()
    expect(validateFieldValues(get('overtime-pay'), { rate: '20', regular: '40', overtime: '5', multiplier: '1.75' }).errors.multiplier).toBeTruthy()
    expect(validateFieldValues(get('overtime-pay'), { rate: '20', regular: '40', overtime: '5', multiplier: '2' }).errors).toEqual({})
  })

  it('missing, negative and non-numeric required inputs are blocked', () => {
    const calc = get('gross-margin')
    expect(validateFieldValues(calc, { revenue: '', cogs: '60000' }).errors.revenue).toBeTruthy()
    expect(validateFieldValues(calc, { revenue: '-5', cogs: '60000' }).errors.revenue).toBeTruthy()
    expect(validateFieldValues(calc, { revenue: 'abc', cogs: '60000' }).errors.revenue).toBeTruthy()
    expect(validateFieldValues(calc, { revenue: '0', cogs: '0' }).errors.revenue).toBeTruthy()
  })

  it('calculate() refuses impossible inputs instead of zero or nonsense results', () => {
    expect(headline('customer-acquisition-cost', { marketing: 100, sales: 0, customers: 0 })).toBe('Invalid result')
    expect(headline('customer-churn', { start: 100, lost: 150 })).toBe('Invalid result')
    expect(headline('conversion-rate', { visitors: 100, conversions: 150 })).toBe('Invalid result')
    expect(headline('sales-revenue-growth', { previous: 0, current: 100 })).toBe('Invalid result')
    expect(headline('safety-stock', { maxDaily: 10, avgDaily: 20, maxLead: 5, avgLead: 7 })).toBe('Invalid result')
    expect(headline('economic-order-quantity', { demand: 1000, orderCost: 50, holding: 0 })).toBe('Invalid result')
    expect(headline('wholesale-pricing', { cost: 40, margin: 100 })).toBe('Invalid result')
    expect(headline('advertising-roi', { spend: 0, revenue: 5000, margin: 40 })).toBe('Invalid result')
  })
})

describe('batch 6 business: independent-review corrections', () => {
  it('safety stock: valid combinations, including maximum equal to average', () => {
    // 30 x 10 - 20 x 7 = 160 (existing example, preserved)
    expect(headline('safety-stock', { maxDaily: 30, avgDaily: 20, maxLead: 10, avgLead: 7 })).toBe('160 units safety stock')
    // Maximum equal to average on both pairs is allowed: 20 x 7 - 20 x 7 = 0
    expect(headline('safety-stock', { maxDaily: 20, avgDaily: 20, maxLead: 7, avgLead: 7 })).toBe('0 units safety stock')
    const ok = validateFieldValues(get('safety-stock'), { maxDaily: '20', avgDaily: '20', maxLead: '7', avgLead: '7' })
    expect(ok.errors).toEqual({})
  })

  it('safety stock: maximum daily usage below average is rejected, naming the input', () => {
    // Product would still be positive (10 x 10 - 20 x 1 = 80): previously calculated, now blocked
    const r = get('safety-stock').calculate({ maxDaily: 10, avgDaily: 20, maxLead: 10, avgLead: 1 })
    expect(r.headline).toBe('Invalid result')
    expect(r.details.join(' ')).toMatch(/Maximum daily usage must be at least average daily usage/)
    const v = validateFieldValues(get('safety-stock'), { maxDaily: '10', avgDaily: '20', maxLead: '10', avgLead: '1' })
    expect(v.errors.maxDaily).toMatch(/Maximum daily usage must be at least average daily usage/)
    expect(v.errors.maxLead).toBeUndefined()
  })

  it('safety stock: maximum lead time below average is rejected, naming the input', () => {
    // Product would still be positive (30 x 5 - 20 x 7 = 10): previously calculated, now blocked
    const r = get('safety-stock').calculate({ maxDaily: 30, avgDaily: 20, maxLead: 5, avgLead: 7 })
    expect(r.headline).toBe('Invalid result')
    expect(r.details.join(' ')).toMatch(/Maximum lead time must be at least average lead time/)
    const v = validateFieldValues(get('safety-stock'), { maxDaily: '30', avgDaily: '20', maxLead: '5', avgLead: '7' })
    expect(v.errors.maxLead).toMatch(/Maximum lead time must be at least average lead time/)
    expect(v.errors.maxDaily).toBeUndefined()
  })

  it('safety stock: negative, missing, empty and non-numeric inputs are blocked', () => {
    const calc = get('safety-stock')
    const valid = { maxDaily: '30', avgDaily: '20', maxLead: '10', avgLead: '7' }
    for (const id of ['maxDaily', 'avgDaily', 'maxLead', 'avgLead'] as const) {
      expect(validateFieldValues(calc, { ...valid, [id]: '-1' }).errors[id]).toBeTruthy()
      expect(validateFieldValues(calc, { ...valid, [id]: '' }).errors[id]).toBeTruthy()
      expect(validateFieldValues(calc, { ...valid, [id]: 'abc' }).errors[id]).toBeTruthy()
    }
    expect(headline('safety-stock', { maxDaily: -30, avgDaily: 20, maxLead: 10, avgLead: 7 })).toBe('Invalid result')
    expect(headline('safety-stock', { maxDaily: NaN, avgDaily: 20, maxLead: 10, avgLead: 7 })).toBe('Invalid result')
  })

  it('EOQ: zero ordering cost is rejected instead of EOQ zero', () => {
    const r = get('economic-order-quantity').calculate({ demand: 10000, orderCost: 0, holding: 2 })
    expect(r.headline).toBe('Invalid result')
    expect(r.details.join(' ')).toMatch(/Cost per order must be above zero/)
    const v = validateFieldValues(get('economic-order-quantity'), { demand: '10000', orderCost: '0', holding: '2' })
    expect(v.errors.orderCost).toMatch(/above zero/)
  })

  it('EOQ: negative, missing, empty and non-numeric inputs are blocked for every field', () => {
    const calc = get('economic-order-quantity')
    const valid = { demand: '10000', orderCost: '50', holding: '2' }
    for (const id of ['demand', 'orderCost', 'holding'] as const) {
      expect(validateFieldValues(calc, { ...valid, [id]: '-1' }).errors[id]).toBeTruthy()
      expect(validateFieldValues(calc, { ...valid, [id]: '' }).errors[id]).toBeTruthy()
      expect(validateFieldValues(calc, { ...valid, [id]: 'abc' }).errors[id]).toBeTruthy()
      expect(validateFieldValues(calc, { ...valid, [id]: '0' }).errors[id]).toBeTruthy()
    }
    expect(headline('economic-order-quantity', { demand: 0, orderCost: 50, holding: 2 })).toBe('Invalid result')
    expect(headline('economic-order-quantity', { demand: 10000, orderCost: -50, holding: 2 })).toBe('Invalid result')
    expect(headline('economic-order-quantity', { demand: 10000, orderCost: 50, holding: 0 })).toBe('Invalid result')
    expect(headline('economic-order-quantity', { demand: NaN, orderCost: 50, holding: 2 })).toBe('Invalid result')
  })

  it('EOQ: correct calculation preserved, orders per year valid', () => {
    const r = get('economic-order-quantity').calculate({ demand: 10000, orderCost: 50, holding: 2 })
    expect(r.headline).toBe('707 units per order')
    // 10,000 / 707.1 = 14.14 orders per year
    expect(r.details.join(' ')).toContain('14.14')
  })

  it('inventory turnover: zero COGS reports no turnover, never zero days', () => {
    const r = get('inventory-turnover').calculate({ cogs: 0, inventory: 100000 })
    expect(r.headline).toBe('No inventory turnover during this period.')
    expect(r.details.join(' ')).not.toMatch(/0 days/)
    expect(r.details.join(' ')).toMatch(/does not mean stock was held for zero days/)
    expect(r.steps?.join(' ')).not.toMatch(/= 0 days/)
  })

  it('inventory turnover: normal calculation preserved when COGS is above zero', () => {
    const r = get('inventory-turnover').calculate({ cogs: 500000, inventory: 100000 })
    expect(r.headline).toBe('5 times per year')
    expect(r.details.join(' ')).toContain('73 days')
    expect(headline('inventory-turnover', { cogs: -1, inventory: 100000 })).toBe('Invalid result')
    expect(headline('inventory-turnover', { cogs: 500000, inventory: 0 })).toBe('Invalid result')
  })
})
