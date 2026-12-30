import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'
const NEW_IDS = ["loan-affordability", "loan-comparison", "interest-only-loan", "down-payment", "home-affordability", "closing-cost", "property-tax", "home-equity", "mortgage-refinancing", "stock-return", "dividend-reinvestment", "capital-gains", "portfolio-allocation", "portfolio-return", "risk-versus-return", "bond-yield", "treasury-bill", "certificate-of-deposit", "savings-goal", "expense-ratio", "cash-flow", "markup", "break-even", "return-on-investment", "return-on-equity", "return-on-assets"] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline
describe('batch12Finance: registration and duplicates', () => {
  it('registers 26 calculators, unique across 347', () => {
    expect(calculators).toHaveLength(347)
    expect(calculators.filter((c) => c.category === 'finance')).toHaveLength(48)
    for (const id of NEW_IDS) { expect(calculatorMap.has(id)).toBe(true); expect(get(id).path).toBe(`/calculators/${id}`); expect(get(id).category).toBe('finance') }
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.name)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
  })
  it('empty inputs produce validation errors', () => {
    for (const id of NEW_IDS) { const values = Object.fromEntries(get(id).fields.map((f) => [f.id, ''])); expect(Object.keys(validateFieldValues(get(id), values).errors).length).toBeGreaterThan(0) }
  })
})
describe('batch12Finance: hand-verified samples', () => {
  it('loan-affordability', () => { expect(headline('loan-affordability', {"income": 6000, "debts": 500, "ratio": 36})).toBe("$1,660.00 maximum new monthly payment") })
  it('loan-comparison', () => { expect(headline('loan-comparison', {"principal": 10000, "rateA": 5, "rateB": 7, "years": 5})).toBe("Loan A is cheaper by $9.30 per month") })
  it('interest-only-loan', () => { expect(headline('interest-only-loan', {"principal": 200000, "rate": 6, "years": 5})).toBe("$1,000.00 per month interest-only") })
  it('down-payment', () => { expect(headline('down-payment', {"price": 300000, "percent": 20, "saved": 45000})).toBe("$15,000.00 still needed") })
  it('home-affordability', () => { expect(headline('home-affordability', {"income": 8000, "debts": 500, "rate": 6, "years": 30, "down": 50000})).toBe("$446,964.04 estimated affordable home price") })
  it('closing-cost', () => { expect(headline('closing-cost', {"price": 300000, "percent": 3, "fees": 2000})).toBe("$11,000.00 estimated closing costs") })
  it('property-tax', () => { expect(headline('property-tax', {"value": 300000, "rate": 1.2, "exemption": 25000})).toBe("$3,300.00 estimated property tax per year") })
  it('home-equity', () => { expect(headline('home-equity', {"value": 400000, "balance": 250000, "ltv": 80})).toBe("$150,000.00 home equity") })
  it('mortgage-refinancing', () => { expect(headline('mortgage-refinancing', {"balance": 250000, "oldRate": 7, "newRate": 5.5, "years": 25, "costs": 4000})).toBe("$231.73 saved per month") })
  it('stock-return', () => { expect(headline('stock-return', {"shares": 100, "buy": 50, "sell": 65, "dividends": 200, "fees": 20})).toBe("$1,680.00 stock profit") })
  it('dividend-reinvestment', () => { expect(headline('dividend-reinvestment', {"principal": 10000, "yieldRate": 4, "growth": 5, "years": 10})).toBe("$24,111.62 estimated future value") })
  it('capital-gains', () => { expect(headline('capital-gains', {"buy": 50, "sell": 80, "quantity": 100, "taxRate": 15, "fees": 20})).toBe("$447.00 estimated capital gains tax") })
  it('portfolio-allocation', () => { expect(headline('portfolio-allocation', {"total": 100000, "stocks": 60, "bonds": 30, "cash": 10})).toBe("$60,000.00 in stocks") })
  it('portfolio-return', () => { expect(headline('portfolio-return', {"start": 100000, "end": 120000, "contributions": 10000, "withdrawals": 0})).toBe("9.09% portfolio return") })
  it('risk-versus-return', () => { expect(headline('risk-versus-return', {"ret": 12, "riskFree": 4, "volatility": 16})).toBe("0.5 Sharpe ratio") })
  it('bond-yield', () => { expect(headline('bond-yield', {"face": 1000, "coupon": 5, "price": 950})).toBe("5.26% current bond yield") })
  it('treasury-bill', () => { expect(headline('treasury-bill', {"face": 10000, "rate": 5, "days": 182})).toBe("$9,747.22 estimated bill price") })
  it('certificate-of-deposit', () => { expect(headline('certificate-of-deposit', {"principal": 10000, "rate": 5, "months": 12})).toBe("$10,511.62 at maturity") })
  it('savings-goal', () => { expect(headline('savings-goal', {"goal": 12000, "saved": 2000, "monthly": 500})).toBe("20 months to reach your goal") })
  it('expense-ratio', () => { expect(headline('expense-ratio', {"balance": 100000, "ratio": 0.5, "years": 10})).toBe("$500.00 estimated fees per year") })
  it('cash-flow', () => { expect(headline('cash-flow', {"income": 6000, "expenses": 3500, "debts": 500, "savings": 800})).toBe("$1,200.00 positive monthly cash flow") })
  it('markup', () => { expect(headline('markup', {"cost": 80, "markup": 25})).toBe("$100.00 selling price") })
  it('break-even', () => { expect(headline('break-even', {"fixed": 10000, "price": 50, "variable": 30})).toBe("500 units to break even") })
  it('return-on-investment', () => { expect(headline('return-on-investment', {"initial": 10000, "final": 13000, "costs": 500})).toBe("25% return on investment") })
  it('return-on-equity', () => { expect(headline('return-on-equity', {"income": 250000, "equity": 1000000})).toBe("25% return on equity") })
  it('return-on-assets', () => { expect(headline('return-on-assets', {"income": 250000, "assets": 2500000})).toBe("10% return on assets") })
})
