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
  { id: 'gpa', values: { scale: 4, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3 }, headline: '3.31 GPA', resultContains: '3.31 GPA' },
  { id: 'cgpa', values: { scale: 4, gpa1: 3.5, credits1: 15, gpa2: 3.8, credits2: 15, gpa3: 3.2, credits3: 12, gpa4: 3.6, credits4: 18 }, headline: '3.55 CGPA', resultContains: '3.55 CGPA' },
  { id: 'grade', values: { earned: 85, total: 100, scale: 0 }, headline: 'B — 85%', resultContains: 'B — 85%' },
  { id: 'final-grade', values: { current: 80, weight: 30, target: 85 }, headline: '96.67% needed on the final exam', resultContains: '96.67% needed on the final exam' },
  { id: 'exam-score', values: { correct: 17, total: 20, marks: 5 }, headline: '85% — B', resultContains: '85% — B' },
  { id: 'weighted-grade', values: { score1: 90, weight1: 30, score2: 80, weight2: 25, score3: 95, weight3: 20, score4: 70, weight4: 15, score5: 85, weight5: 10 }, headline: '85%', resultContains: '85%' },
  { id: 'grade-point-converter', values: { value: 3.5, fromScale: 4, toScale: 10 }, headline: '8.75 on the 10 scale', resultContains: '8.75 on the 10 scale' },
  { id: 'percentage-grade', values: { earned: 85, total: 100, scale: 0 }, headline: '85% — B', resultContains: '85% — B' },
  { id: 'class-rank', values: { gpa: 3.8, average: 3.0, size: 200 }, headline: 'Estimated rank 11 of 200', resultContains: 'Estimated rank 11 of 200' },
  { id: 'attendance', values: { attended: 25, total: 30, target: 75 }, headline: '83.33% attendance', resultContains: '83.33% attendance' },
  { id: 'study-time', values: { topics: 6, minutesPerTopic: 45 }, headline: '4.5 hours', resultContains: '4.5 hours' },
  { id: 'study-schedule', values: { hours: 10, days: 5 }, headline: '2 hours per day', resultContains: '2 hours per day' },
  { id: 'reading-speed', values: { words: 1200, minutes: 6 }, headline: '200 words per minute', resultContains: '200 words per minute' },
  { id: 'reading-time', values: { words: 37500, wpm: 250 }, headline: '2 hours 30 minutes', resultContains: '2 hours 30 minutes' },
  { id: 'word-count', values: { text: 'The quick brown fox jumps over the lazy dog' }, headline: '9 words', resultContains: '9 words' },
  { id: 'typing-speed', values: { words: 300, minutes: 5, errors: 6 }, headline: '60 words per minute', resultContains: '60 words per minute' },
  { id: 'learning-progress', values: { completed: 8, total: 12, hoursPerModule: 3 }, headline: '66.67% complete', resultContains: '66.67% complete' },
  { id: 'course-grade', values: { assignAvg: 90, assignWeight: 30, quizAvg: 85, quizWeight: 20, examAvg: 88, examWeight: 40, partAvg: 95, partWeight: 10 }, headline: '88.7%', resultContains: '88.7%' },
  { id: 'semester-gpa', values: { cgpa: 3.2, completedCredits: 30, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3 }, headline: 'Semester GPA 3.31 — new CGPA 3.23', resultContains: 'Semester GPA 3.31 — new CGPA 3.23' },
  { id: 'cumulative-gpa', values: { scale: 4, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3, grade5: 3, credits5: 4, grade6: 4, credits6: 3 }, headline: '3.35', resultContains: '3.35' },
  { id: 'credit-hours', values: { credits1: 3, credits2: 4, credits3: 3, credits4: 5 }, headline: '15 credit hours', resultContains: '15 credit hours' },
  { id: 'graduation-progress', values: { earned: 75, required: 120, perSemester: 15 }, headline: '62.5% complete', resultContains: '62.5% complete' },
  { id: 'scholarship-budget', values: { totalCost: 40000, scholarship: 20000, otherAid: 8000, years: 4 }, headline: '$12,000.00 still needed', resultContains: '$12,000.00 still needed' },
  { id: 'student-loan-repayment', values: { principal: 20000, rate: 6, years: 10 }, headline: '$222.04 / month', resultContains: '$222.04' },
  { id: 'tuition-cost', values: { costPerCredit: 400, credits: 30, fees: 1000, years: 4 }, headline: '$52,000.00', resultContains: '$52,000.00' },
  { id: 'education-savings', values: { principal: 1000, monthlyContributions: 200, rate: 5, years: 10 }, headline: '$32,685.35', resultContains: '$32,685.35' },
  { id: 'sample-size', values: { population: 10000, confidence: 1.96, margin: 5 }, headline: '370 people', resultContains: '370 people' },
  { id: 'scientific-notation', values: { value: 1500000, exponent: 0, mode: 0 }, headline: '1.5 × 10^6', resultContains: '1.5 × 10^6' },
  { id: 'equation-solver', values: { a: 2, b: 3, c: 7 }, headline: 'x = 2', resultContains: 'x = 2' },
  { id: 'quadratic-equation', values: { a: 1, b: -5, c: 6 }, headline: 'x = 2 or x = 3', resultContains: 'x = 2 or x = 3' },
  { id: 'algebra', values: { expression: '2x^2 + 3x - 5', x: 2 }, headline: '9', resultContains: '9' },
  { id: 'geometry', values: { shape: 0, radius: 5, length: 0, width: 0, base: 0, height: 0, side: 0 }, headline: '78.54 cm²', resultContains: '78.54 cm²' },
  { id: 'probability', values: { mode: 2, p: 0, p2: 0, n: 10, r: 3 }, headline: '120 combinations', resultContains: '120 combinations' },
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

  it('exam-countdown: worked example is correct for its stated reference date', () => {
    const calculator = calculatorMap.get('exam-countdown')!
    // The example is anchored to an exam on 15 December 2026 with reference date 20 November 2026.
    expect(calculator.example.inputs).toContain('20 November 2026')
    // Days from the reference date to the exam, computed independently of the calculator.
    const reference = new Date(2026, 10, 20)
    const exam = new Date(2026, 11, 15)
    const expected = Math.round((exam.getTime() - reference.getTime()) / 86400000)
    expect(expected).toBe(25)
    expect(calculator.example.result).toContain('25 days to go')
    // And the calculator itself still returns a well-formed countdown for those inputs today.
    expect(calculator.calculate({ examDay: 15, examMonth: 12, examYear: 2026 }).headline).toMatch(/days to go|the exam is today|has already passed/)
  })

  it('assignment-deadline: worked example is correct for its stated reference date', () => {
    const calculator = calculatorMap.get('assignment-deadline')!
    // The example is anchored to a deadline of 15 December 2026 with reference date 20 November 2026.
    expect(calculator.example.inputs).toContain('20 November 2026')
    // Days from the reference date to the deadline, computed independently of the calculator.
    const reference = new Date(2026, 10, 20)
    const deadline = new Date(2026, 11, 15)
    const days = Math.round((deadline.getTime() - reference.getTime()) / 86400000)
    expect(days).toBe(25)
    // Pages left (50 − 10 = 40) spread over those 25 days.
    const daily = (50 - 10) / days
    expect(daily).toBe(1.6)
    expect(calculator.example.result).toContain('1.6 pages per day')
    // And the calculator itself still returns a well-formed daily target for those inputs today.
    expect(calculator.calculate({ deadlineDay: 15, deadlineMonth: 12, deadlineYear: 2026, totalPages: 50, pagesCompleted: 10 }).headline).toMatch(/pages per day|Deadline today|has already passed/)
  })
})
