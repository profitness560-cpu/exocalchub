import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { categories, visibleCategories } from '../src/data/categories'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = ["child-baby-age", "baby-weight-percentile", "baby-height-percentile", "baby-feeding", "formula-feeding", "breastfeeding-schedule", "baby-sleep", "nap-schedule", "baby-growth-tracker", "pregnancy-week", "pregnancy-trimester", "pregnancy-milestone", "conception-date", "fertile-window", "ovulation-date", "baby-due-date", "child-bmi", "child-height-predictor", "child-activity", "child-nutrition", "school-age", "school-readiness", "childcare-cost", "babysitting-cost", "family-budget", "family-meal-budget", "diaper-cost", "baby-essentials-budget", "child-education-savings"] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch 7 parenting: registration, duplicates and URLs', () => {
  it('registers all 29 roadmap parenting calculators with unique ids, names and paths', () => {
    expect(NEW_IDS).toHaveLength(29)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
      expect(get(id).category).toBe('parenting')
    }
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.name)).size).toBe(calculators.length)
  })
  it('counts 390 calculators (362 before batches 14-15 + 28 new), 29 in Parenting', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'parenting')).toHaveLength(29)
    expect(categories.some((c) => c.id === 'parenting')).toBe(true)
    expect(visibleCategories(calculators).some((c) => c.id === 'parenting')).toBe(true)
  })
  it('near-duplicates are differentiated from existing calculators', () => {
    expect(get('child-baby-age').calculate({ birthDay: 15, birthMonth: 1, birthYear: 2024, asOfDay: 15, asOfMonth: 7, asOfYear: 2026 }).details.join(' ')).toMatch(/Age Calculator/)
    expect(get('child-bmi').explanation).toMatch(/adult BMI Calculator/)
    expect(get('family-budget').explanation).toMatch(/Monthly Budget Calculator/)
    expect(get('child-education-savings').explanation).toMatch(/Education Savings Calculator/)
  })
  it('health, pregnancy and baby tools carry estimate and not-medical-advice wording', () => {
    for (const id of ['baby-weight-percentile', 'baby-height-percentile', 'baby-feeding', 'formula-feeding', 'breastfeeding-schedule', 'baby-sleep', 'nap-schedule', 'baby-growth-tracker', 'pregnancy-week', 'pregnancy-trimester', 'pregnancy-milestone', 'conception-date', 'fertile-window', 'ovulation-date', 'baby-due-date', 'child-bmi', 'child-height-predictor', 'child-activity', 'child-nutrition']) {
      expect(get(id).explanation).toMatch(/not medical advice/i)
    }
    expect(get('baby-weight-percentile').explanation + get('baby-weight-percentile').calculate({ ageMonths: 6, weight: 7.9, sex: 1 }).details.join(' ')).toMatch(/not official WHO or CDC/i)
    expect(get('fertile-window').calculate({ lmpDay: 1, lmpMonth: 1, lmpYear: 2026, cycle: 28 }).details.join(' ')).toMatch(/must not be used as contraception/i)
    expect(get('ovulation-date').calculate({ lmpDay: 1, lmpMonth: 1, lmpYear: 2026, cycle: 28 }).details.join(' ')).toMatch(/must not be used as contraception/i)
  })
})

describe('batch 7 parenting: calculations (hand-verified)', () => {

  it('child-baby-age: 2 years, 6 months, 0 days', () => { expect(headline('child-baby-age', {"birthDay": 15, "birthMonth": 1, "birthYear": 2024, "asOfDay": 15, "asOfMonth": 7, "asOfYear": 2026})).toBe("2 years, 6 months, 0 days") })
  it('baby-weight-percentile: About the 50th percentile (estimate)', () => { expect(headline('baby-weight-percentile', {"ageMonths": 6, "weight": 7.9, "sex": 1})).toBe("About the 50th percentile (estimate)") })
  it('baby-height-percentile: About the 50th percentile (estimate)', () => { expect(headline('baby-height-percentile', {"ageMonths": 12, "height": 74, "sex": 0})).toBe("About the 50th percentile (estimate)") })
  it('baby-feeding: About 900 ml per day', () => { expect(headline('baby-feeding', {"weight": 6, "feeds": 6})).toBe("About 900 ml per day") })
  it('formula-feeding: About 150 ml per feed', () => { expect(headline('formula-feeding', {"weight": 5, "feeds": 5, "scoopMl": 30})).toBe("About 150 ml per feed") })
  it('breastfeeding-schedule: About 240 minutes feeding per day', () => { expect(headline('breastfeeding-schedule', {"feeds": 8, "minutes": 30})).toBe("About 240 minutes feeding per day") })
  it('baby-sleep: Typical range: 12–16 hours per day', () => { expect(headline('baby-sleep', {"ageMonths": 9, "sleepHours": 13})).toBe("Typical range: 12–16 hours per day") })
  it('nap-schedule: Typically 2-3 naps a day at this age', () => { expect(headline('nap-schedule', {"ageMonths": 8, "wakeHour": 7})).toBe("Typically 2-3 naps a day at this age") })
  it('baby-growth-tracker: 2,000 g gained since birth', () => { expect(headline('baby-growth-tracker', {"birthWeight": 3.4, "currentWeight": 5.4, "ageWeeks": 10})).toBe("2,000 g gained since birth") })
  it('pregnancy-week: 10 weeks, 0 days pregnant (estimate)', () => { expect(headline('pregnancy-week', {"lmpDay": 1, "lmpMonth": 1, "lmpYear": 2026, "asOfDay": 12, "asOfMonth": 3, "asOfYear": 2026})).toBe("10 weeks, 0 days pregnant (estimate)") })
  it('pregnancy-trimester: Second trimester', () => { expect(headline('pregnancy-trimester', {"weeks": 20})).toBe("Second trimester") })
  it('pregnancy-milestone: Around week 20: anatomy scan time; movements often felt clearly.', () => { expect(headline('pregnancy-milestone', {"weeks": 20})).toBe("Around week 20: anatomy scan time; movements often felt clearly") })
  it('conception-date: Conception around 15 January 2026 (estimate)', () => { expect(headline('conception-date', {"dueDay": 8, "dueMonth": 10, "dueYear": 2026})).toBe("Conception around 15 January 2026 (estimate)") })
  it('fertile-window: Fertile window about 10 January 2026 to 16 January 2026', () => { expect(headline('fertile-window', {"lmpDay": 1, "lmpMonth": 1, "lmpYear": 2026, "cycle": 28})).toBe("Fertile window about 10 January 2026 to 16 January 2026") })
  it('ovulation-date: Ovulation around 15 January 2026 (estimate)', () => { expect(headline('ovulation-date', {"lmpDay": 1, "lmpMonth": 1, "lmpYear": 2026, "cycle": 28})).toBe("Ovulation around 15 January 2026 (estimate)") })
  it('baby-due-date: Estimated due date: 8 October 2026', () => { expect(headline('baby-due-date', {"method": 1, "lmpDay": 1, "lmpMonth": 1, "lmpYear": 2026, "conDay": 0, "conMonth": 0, "conYear": 0})).toBe("Estimated due date: 8 October 2026") })
  it('child-bmi: BMI 17.8 (child — percentile needed)', () => { expect(headline('child-bmi', {"weight": 30, "height": 130, "ageYears": 9, "sex": 1})).toBe("BMI 17.8 (child — percentile needed)") })
  it('child-height-predictor: Predicted adult height about 178 cm', () => { expect(headline('child-height-predictor', {"mother": 165, "father": 178, "sex": 1})).toBe("Predicted adult height about 178 cm") })
  it('child-activity: Typical target: about 60 active minutes a day', () => { expect(headline('child-activity', {"ageYears": 8, "activeMinutes": 45})).toBe("Typical target: about 60 active minutes a day") })
  it('child-nutrition: About 1,800 calories per day (estimate)', () => { expect(headline('child-nutrition', {"ageYears": 10, "sex": 1, "activity": 1})).toBe("About 1,800 calories per day (estimate)") })
  it('school-age: Age 5 years, 5 months on that date', () => { expect(headline('school-age', {"birthDay": 15, "birthMonth": 3, "birthYear": 2021, "cutoffDay": 1, "cutoffMonth": 9, "cutoffYear": 2026})).toBe("Age 5 years, 5 months on that date") })
  it('school-readiness: About 2 months below the minimum age', () => { expect(headline('school-readiness', {"birthDay": 1, "birthMonth": 11, "birthYear": 2021, "startDay": 1, "startMonth": 9, "startYear": 2026, "minAge": 5})).toBe("About 2 months below the minimum age") })
  it('childcare-cost: $8,640.00 per year', () => { expect(headline('childcare-cost', {"rate": 60, "days": 3, "weeks": 48, "children": 1})).toBe("$8,640.00 per year") })
  it('babysitting-cost: $66.00 total', () => { expect(headline('babysitting-cost', {"rate": 15, "hours": 4, "extraChildren": 0, "tip": 10})).toBe("$66.00 total") })
  it('family-budget: $500.00 left over per month', () => { expect(headline('family-budget', {"income": 4000, "housing": 1400, "food": 700, "transport": 300, "childcare": 600, "other": 500})).toBe("$500.00 left over per month") })
  it('family-meal-budget: $168.00 per week', () => { expect(headline('family-meal-budget', {"people": 4, "costPerMeal": 3, "meals": 14})).toBe("$168.00 per week") })
  it('diaper-cost: $730.50 over 12 months', () => { expect(headline('diaper-cost', {"perDay": 8, "costEach": 0.25, "months": 12})).toBe("$730.50 over 12 months") })
  it('baby-essentials-budget: $3,000.00 total baby budget', () => { expect(headline('baby-essentials-budget', {"equipment": 800, "clothing": 400, "monthly": 150, "months": 12})).toBe("$3,000.00 total baby budget") })
  it('child-education-savings: $15,528.23 projected education fund', () => { expect(headline('child-education-savings', {"monthly": 100, "years": 10, "rate": 5})).toBe("$15,528.23 projected education fund") })

  it('baby due date: conception method ignores last-period fields and vice versa', () => {
    expect(headline('baby-due-date', { method: 2, lmpDay: 0, lmpMonth: 0, lmpYear: 0, conDay: 15, conMonth: 1, conYear: 2026 })).toBe('Estimated due date: 8 October 2026')
    const errorsFor = (values: Record<string, string>) => validateFieldValues(get('baby-due-date'), values).errors
    expect(errorsFor({ method: '1', lmpDay: '1', lmpMonth: '1', lmpYear: '2026', conDay: '', conMonth: '', conYear: '' })).toEqual({})
    expect(errorsFor({ method: '2', lmpDay: '', lmpMonth: '', lmpYear: '', conDay: '15', conMonth: '1', conYear: '2026' })).toEqual({})
    expect(Object.keys(errorsFor({ method: '1', lmpDay: '', lmpMonth: '', lmpYear: '', conDay: '15', conMonth: '1', conYear: '2026' })).length).toBeGreaterThan(0)
  })
  it('invalid dates and impossible inputs are refused, never zero results', () => {
    expect(headline('child-baby-age', { birthDay: 30, birthMonth: 2, birthYear: 2024, asOfDay: 1, asOfMonth: 3, asOfYear: 2026 })).toBe('Invalid result')
    expect(headline('baby-due-date', { method: 1, lmpDay: 31, lmpMonth: 4, lmpYear: 2026, conDay: 0, conMonth: 0, conYear: 0 })).toBe('Invalid result')
    expect(headline('baby-feeding', { weight: 0, feeds: 6 })).toBe('Invalid result')
    expect(headline('formula-feeding', { weight: 5, feeds: 0, scoopMl: 30 })).toBe('Invalid result')
    expect(headline('child-bmi', { weight: 0, height: 130, ageYears: 9, sex: 1 })).toBe('Invalid result')
  })
  it('mortar-era conditional validation and existing tools remain intact (spot check)', () => {
    expect(headline('speed-distance-time', { mode: 0, distance: 100, time: 2, speed: 0 })).toContain('50')
  })
})
