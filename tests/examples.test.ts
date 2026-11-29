import { describe, expect, it } from 'vitest'
import { calculatorMap } from '../src/data/calculators'

// Each worked example in the calculator data is checked against the real
// calculation: the example's inputs are run through calculate() and the
// headline must match, and the example's stated result must contain the
// same figure. If a formula changes, these tests fail first.
const cases: { id: string; values: Record<string, number | string>; headline: string; resultContains: string }[] = [
  { id: 'bmi', values: { weight: 70, height: 175 }, headline: '22.86 — Normal weight', resultContains: '22.86 — Normal weight' },
  { id: 'bmr', values: { weight: 70, height: 175, age: 30, sex: 1 }, headline: '1,649 calories/day', resultContains: '1,649 calories/day' },
  { id: 'body-fat', values: { waist: 90, neck: 40, hip: 0, height: 175, sex: 1 }, headline: '19.21% estimated body fat', resultContains: '19.21% estimated body fat' },
  { id: 'ideal-weight', values: { height: 175, sex: 1 }, headline: '70.46 kg', resultContains: '70.46 kg' },
  { id: 'calorie', values: { bmr: 1649, activity: 1.55 }, headline: '2,556 calories/day', resultContains: '2,556 calories/day' },
  { id: 'water-intake', values: { weight: 70, activity: 30 }, headline: '2.8 liters/day', resultContains: '2.8 liters/day' },
  { id: 'loan', values: { principal: 10000, rate: 12, years: 1 }, headline: '$888.49 / month', resultContains: '$888.49' },
  { id: 'mortgage', values: { principal: 200000, rate: 6, years: 30 }, headline: '$1,199.10 / month', resultContains: '$1,199.10' },
  { id: 'compound-interest', values: { principal: 1000, rate: 10, years: 2, contributions: 100 }, headline: '$1,420.00', resultContains: '$1,420.00' },
  { id: 'savings', values: { principal: 1000, rate: 5, years: 5, contributions: 0, monthlyContributions: 100 }, headline: '$8,076.89', resultContains: '$8,076.89' },
  { id: 'investment-return', values: { principal: 10000, rate: 8, years: 15, contributions: 2000 }, headline: '$86,025.92', resultContains: '$86,025.92' },
  { id: 'retirement', values: { principal: 0, rate: 7, years: 30, contributions: 6000 }, headline: '$566,764.72', resultContains: '$566,764.72' },
  { id: 'vat', values: { principal: 100, rate: 20, mode: 0 }, headline: '$120.00 including VAT', resultContains: '$120.00 including VAT' },
  { id: 'discount', values: { principal: 100, rate: 25 }, headline: '$75.00', resultContains: '$75.00' },
  { id: 'profit-margin', values: { revenue: 100, cost: 60 }, headline: '40% profit margin', resultContains: 'Profit margin 40%' },
  { id: 'percentage', values: { principal: 12.5, rate: 80, mode: 0 }, headline: '10', resultContains: '10' },
  { id: 'scientific', values: { expression: 'sqrt(16) + 2^3' }, headline: '12', resultContains: '12' },
  { id: 'average', values: { numbers: '10, 20, 30' }, headline: '20', resultContains: '20' },
  { id: 'ratio', values: { a: 2, b: 3, c: 10 }, headline: '15', resultContains: '15' },
  { id: 'fraction', values: { a: 1, b: 2, c: 1, d: 3 }, headline: '5/6', resultContains: '5/6' },
  { id: 'length', values: { value: 100, unit: 0 }, headline: '328.08', resultContains: '328.08' },
  { id: 'weight', values: { value: 70, unit: 0 }, headline: '154.32', resultContains: '154.32' },
  { id: 'temperature', values: { value: 36.6, unit: 0 }, headline: '97.88', resultContains: '97.88' },
  { id: 'area', values: { value: 20, unit: 0 }, headline: '215.28', resultContains: '215.28' },
  { id: 'volume', values: { value: 10, unit: 0 }, headline: '2.64', resultContains: '2.64' },
  { id: 'speed', values: { value: 100, unit: 0 }, headline: '62.14', resultContains: '62.14' },
  { id: 'time', values: { value: 90, unit: 0 }, headline: '1.5', resultContains: '1.5' },
  { id: 'data-storage', values: { value: 2.5, unit: 0 }, headline: '2,560', resultContains: '2,560' },
  { id: 'debt-payoff', values: { balance: 5000, rate: 18, payment: 200 }, headline: 'Debt-free in 32 months', resultContains: 'Debt-free in 32 months' },
  { id: 'credit-card-payoff', values: { balance: 1000, rate: 24, payment: 50 }, headline: 'Debt-free in 26 months', resultContains: 'Debt-free in 26 months' },
  { id: 'personal-loan', values: { principal: 10000, rate: 12, years: 1 }, headline: '$888.49 / month', resultContains: '$888.49' },
  { id: 'auto-loan', values: { price: 25000, down: 5000, rate: 6, years: 5 }, headline: '$386.66 / month', resultContains: '$386.66' },
  { id: 'investment-growth', values: { principal: 1000, monthlyContribution: 100, rate: 7, years: 10, compounding: 12 }, headline: '$19,318.14', resultContains: '$19,318.14' },
  { id: 'dividend', values: { shares: 100, price: 50, dividend: 2 }, headline: '$200.00 per year', resultContains: '$200.00 per year' },
  { id: 'emergency-fund', values: { expenses: 2000, months: 6 }, headline: '$12,000.00', resultContains: '$12,000.00' },
  { id: 'net-worth', values: { cash: 5000, investments: 20000, property: 250000, otherAssets: 10000, mortgage: 180000, loans: 10000, cards: 2000 }, headline: '$93,000.00', resultContains: '$93,000.00' },
  { id: 'rent-vs-buy', values: { rent: 1500, price: 250000, down: 50000, rate: 6, years: 30, stay: 7, maintenance: 1, appreciation: 3, buyCost: 2, sellCost: 6 }, headline: 'Buying costs $62,517.10 less over 7 years', resultContains: 'Buying costs $62,517.10 less' },
  { id: 'inflation-impact', values: { principal: 100, rate: 3, years: 10 }, headline: 'You will need $134.39', resultContains: '$134.39' },
  { id: 'tdee', values: { weight: 80, height: 180, age: 35, sex: 1, activity: 1.725 }, headline: '3,027 calories/day', resultContains: '3,027 calories/day' },
  { id: 'macro-split', values: { calories: 2000, protein: 25, carbs: 50, fat: 25 }, headline: '125 g protein · 250 g carbs · 55.56 g fat', resultContains: '125 g protein' },
  { id: 'protein-intake', values: { weight: 70, goal: 1.6 }, headline: '112 g/day', resultContains: '112 g/day' },
  { id: 'one-rep-max', values: { weight: 100, reps: 5 }, headline: '116.67 kg', resultContains: '116.67 kg' },
  { id: 'heart-rate-zones', values: { age: 30 }, headline: 'Max heart rate 190 bpm', resultContains: 'Max heart rate 190 bpm' },
  { id: 'target-heart-rate', values: { age: 40, resting: 60, intensity: 70 }, headline: '144 bpm', resultContains: '144 bpm' },
  { id: 'vo2-max', values: { age: 30, resting: 60 }, headline: '48.45 ml/kg/min', resultContains: '48.45 ml/kg/min' },
  { id: 'running-pace', values: { distance: 10, time: 50 }, headline: '5 min/km', resultContains: '5 min/km' },
  { id: 'race-time', values: { distance: 5, time: 25, target: 10 }, headline: '52.12 minutes', resultContains: '52.12 minutes' },
  { id: 'calories-burned', values: { activity: 9.8, weight: 70, duration: 30 }, headline: '343 kcal', resultContains: '343 kcal' },
  { id: 'steps-to-calories', values: { steps: 10000, weight: 70 }, headline: '400 kcal', resultContains: '400 kcal' },
  { id: 'sleep-cycles', values: { wakeHour: 7, wakeMinute: 0, cycles: 5 }, headline: '11:15 PM', resultContains: '11:15 PM' },
  { id: 'waist-to-hip', values: { waist: 75, hip: 100, sex: 0 }, headline: '0.75 — Low risk', resultContains: '0.75 — Low risk' },
  { id: 'waist-to-height', values: { waist: 85, height: 175 }, headline: '0.49 — Healthy range', resultContains: '0.49 — Healthy range' },
  { id: 'lean-body-mass', values: { weight: 80, height: 180, sex: 1 }, headline: '61.42 kg', resultContains: '61.42 kg' },
  { id: 'ffmi', values: { leanMass: 61.42, height: 180 }, headline: '18.96 — Average', resultContains: '18.96 — Average' },
  { id: 'body-frame', values: { height: 165, wrist: 15, sex: 0 }, headline: 'Medium frame', resultContains: 'Medium frame' },
  { id: 'weight-loss-timeline', values: { current: 90, target: 80, rate: 0.5 }, headline: '20 weeks', resultContains: '20 weeks' },
  { id: 'muscle-gain-rate', values: { weight: 70, experience: 1.25 }, headline: '0.88 kg/month', resultContains: '0.88 kg/month' },
  { id: 'fasting-window', values: { fastHours: 16, mealHour: 12 }, headline: 'Eating window 12:00 PM – 8:00 PM', resultContains: 'Eating window 12:00 PM – 8:00 PM' },
  { id: 'cholesterol-ratio', values: { total: 200, hdl: 50 }, headline: '4 — Average', resultContains: '4 — Average' },
  { id: 'blood-pressure', values: { systolic: 135, diastolic: 85 }, headline: 'Stage 1 hypertension', resultContains: 'Stage 1 hypertension' },
  { id: 'diabetes-risk', values: { age: 50, bmi: 28, waist: 100, activity: 0, family: 1 }, headline: 'Slightly elevated risk — 11 points', resultContains: 'Slightly elevated risk — 11 points' },
  { id: 'met-minutes', values: { activity: 3.3, minutes: 30, days: 5 }, headline: '495 MET-minutes/week', resultContains: '495 MET-minutes/week' },
  { id: 'recovery-heart-rate', values: { peak: 175, after: 145 }, headline: '30 bpm drop — Excellent recovery', resultContains: '30 bpm drop — Excellent recovery' },
]

describe('worked examples match the calculators', () => {
  for (const { id, values, headline, resultContains } of cases) {
    it(`${id}: worked example produces the stated result`, () => {
      const calculator = calculatorMap.get(id)!
      expect(calculator.calculate(values as unknown as Record<string, number>).headline).toBe(headline)
      expect(calculator.example.result).toContain(resultContains)
    })
  }

  it('age: worked example is correct for its stated reference date', () => {
    const calculator = calculatorMap.get('age')!
    // The example is anchored to 15 June 1990 with reference date 20 November 2026.
    expect(calculator.example.inputs).toContain('20 November 2026')
    // Age as of the reference date, computed independently of the calculator:
    // 2026 - 1990 = 36 and the 15 June birthday had already passed by 20 November.
    const reference = new Date(2026, 10, 20)
    let expected = reference.getFullYear() - 1990
    if (reference.getMonth() < 5 || (reference.getMonth() === 5 && reference.getDate() < 15)) expected -= 1
    expect(expected).toBe(36)
    expect(calculator.example.result).toContain('36 years')
    // And the calculator itself still returns a well-formed age for those inputs today.
    expect(calculator.calculate({ birthYear: 1990, birthMonth: 6, birthDay: 15 }).headline).toMatch(/^\d+ years$/)
  })
})
