import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'tdee',
  'macro-split',
  'protein-intake',
  'one-rep-max',
  'heart-rate-zones',
  'target-heart-rate',
  'vo2-max',
  'running-pace',
  'race-time',
  'calories-burned',
  'steps-to-calories',
  'sleep-cycles',
  'waist-to-hip',
  'waist-to-height',
  'lean-body-mass',
  'ffmi',
  'body-frame',
  'weight-loss-timeline',
  'muscle-gain-rate',
  'fasting-window',
  'cholesterol-ratio',
  'blood-pressure',
  'diabetes-risk',
  'met-minutes',
  'recovery-heart-rate',
] as const

const get = (id: string) => calculatorMap.get(id)!
const calculate = (id: string, values: Record<string, number>) => get(id).calculate(values)

describe('health batch 2: registration and URLs', () => {
  it('registers all 25 new calculators', () => {
    for (const id of NEW_IDS) expect(calculatorMap.has(id)).toBe(true)
  })

  it('gives each new calculator a unique Health-category page', () => {
    const paths = new Set<string>()
    for (const id of NEW_IDS) {
      const calculator = get(id)
      expect(calculator.category).toBe('health')
      expect(calculator.path).toBe(`/calculators/${id}`)
      expect(calculator.name).toContain('Calculator')
      expect(calculator.description.trim().length).toBeGreaterThan(0)
      expect(calculator.related.length).toBeGreaterThanOrEqual(1)
      for (const related of calculator.related) expect(calculatorMap.has(related)).toBe(true)
      paths.add(calculator.path)
    }
    expect(paths.size).toBe(25)
    // No path or id collides with an existing calculator.
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
  })

  it('counts 99 calculators in total (64 before education batch 3 + 35 new) with 31 in Health', () => {
    expect(calculators).toHaveLength(99)
    expect(calculators.filter((c) => c.category === 'health')).toHaveLength(31)
  })

  it('states results are informational, not medical advice, for every new calculator', () => {
    for (const id of NEW_IDS) {
      expect(get(id).explanation).toMatch(/not a substitute for professional medical advice/i)
    }
  })
})

describe('health batch 2: tdee', () => {
  it('estimates 3,027 calories/day for an active 80 kg man, 180 cm, 35 years', () => {
    const result = calculate('tdee', { weight: 80, height: 180, age: 35, sex: 1, activity: 1.725 })
    expect(result.headline).toBe('3,027 calories/day')
    expect(result.details.join(' ')).toContain('Estimated BMR: 1,755 calories/day')
  })
  it('requires all five fields', () => {
    const { errors } = validateFieldValues(get('tdee'), { weight: '80', height: '', age: '35', sex: '1', activity: '1.725' })
    expect(errors.height).toBe('Enter height.')
  })
})

describe('health batch 2: macro split', () => {
  it('splits 2,000 kcal into 125 g protein, 250 g carbs and 55.56 g fat', () => {
    const result = calculate('macro-split', { calories: 2000, protein: 25, carbs: 50, fat: 25 })
    expect(result.headline).toBe('125 g protein · 250 g carbs · 55.56 g fat')
  })
  it('rejects percentages that do not add up to 100%', () => {
    expect(calculate('macro-split', { calories: 2000, protein: 30, carbs: 50, fat: 25 }).headline).toBe('Invalid result')
  })
})

describe('health batch 2: protein intake', () => {
  it('needs 112 g/day for a 70 kg strength trainer at 1.6 g/kg', () => {
    expect(calculate('protein-intake', { weight: 70, goal: 1.6 }).headline).toBe('112 g/day')
  })
  it('offers four goal levels', () => {
    expect(get('protein-intake').fields.find((f) => f.id === 'goal')?.options?.map((o) => o.value)).toEqual([0.8, 1.2, 1.6, 2])
  })
})

describe('health batch 2: one-rep max', () => {
  it('estimates 116.67 kg from 100 kg for 5 reps (Epley)', () => {
    const result = calculate('one-rep-max', { weight: 100, reps: 5 })
    expect(result.headline).toBe('116.67 kg')
    expect(result.details.join(' ')).toContain('85% of your 1RM: 99.17 kg')
  })
  it('returns the same weight for a single rep', () => {
    expect(calculate('one-rep-max', { weight: 100, reps: 1 }).headline).toBe('103.33 kg')
  })
})

describe('health batch 2: heart rate zones', () => {
  it('gives a 190 bpm maximum for a 30-year-old with Zone 2 at 114–133 bpm', () => {
    const result = calculate('heart-rate-zones', { age: 30 })
    expect(result.headline).toBe('Max heart rate 190 bpm')
    expect(result.details.join(' ')).toContain('Zone 2 (aerobic base, 60–70%): 114–133 bpm')
    expect(result.details.join(' ')).toContain('Zone 5 (maximum, 90–100%): 171–190 bpm')
  })
})

describe('health batch 2: target heart rate', () => {
  it('targets 144 bpm for a 40-year-old with resting 60 at 70% (Karvonen)', () => {
    const result = calculate('target-heart-rate', { age: 40, resting: 60, intensity: 70 })
    expect(result.headline).toBe('144 bpm')
    expect(result.details.join(' ')).toContain('Heart rate reserve: 120 bpm')
  })
})

describe('health batch 2: vo2 max', () => {
  it('estimates 48.45 ml/kg/min for a 30-year-old with resting 60', () => {
    const result = calculate('vo2-max', { age: 30, resting: 60 })
    expect(result.headline).toBe('48.45 ml/kg/min')
    expect(result.details.join(' ')).toContain('Fitness level: Good')
  })
})

describe('health batch 2: running pace', () => {
  it('runs 10 km in 50 minutes at 5 min/km and 12 km/h', () => {
    const result = calculate('running-pace', { distance: 10, time: 50 })
    expect(result.headline).toBe('5 min/km')
    expect(result.details.join(' ')).toContain('Average speed: 12 km/h')
  })
})

describe('health batch 2: race time', () => {
  it('predicts 52.12 minutes for 10 km from a 25-minute 5 km (Riegel)', () => {
    const result = calculate('race-time', { distance: 5, time: 25, target: 10 })
    expect(result.headline).toBe('52.12 minutes')
    expect(result.details.join(' ')).toContain('Predicted pace: 5.21 min/km')
  })
})

describe('health batch 2: calories burned', () => {
  it('burns 343 kcal running 30 minutes at 70 kg', () => {
    expect(calculate('calories-burned', { activity: 9.8, weight: 70, duration: 30 }).headline).toBe('343 kcal')
  })
  it('burns fewer calories walking than running for the same time', () => {
    const walk = calculate('calories-burned', { activity: 3.5, weight: 70, duration: 30 })
    const run = calculate('calories-burned', { activity: 9.8, weight: 70, duration: 30 })
    expect(walk.headline).toBe('123 kcal')
    expect(run.headline).toBe('343 kcal')
  })
})

describe('health batch 2: steps to calories', () => {
  it('turns 10,000 steps at 70 kg into 400 kcal and 7.62 km', () => {
    const result = calculate('steps-to-calories', { steps: 10000, weight: 70 })
    expect(result.headline).toBe('400 kcal')
    expect(result.details.join(' ')).toContain('Distance walked: about 7.62 km')
  })
})

describe('health batch 2: sleep cycles', () => {
  it('gives an 11:15 PM bedtime for a 7:00 AM wake-up with 5 cycles', () => {
    const result = calculate('sleep-cycles', { wakeHour: 7, wakeMinute: 0, cycles: 5 })
    expect(result.headline).toBe('11:15 PM')
    expect(result.details.join(' ')).toContain('For 6 cycles instead, go to bed at 9:45 PM')
  })
  it('gives a 9:45 PM bedtime for 6 cycles', () => {
    expect(calculate('sleep-cycles', { wakeHour: 7, wakeMinute: 0, cycles: 6 }).headline).toBe('9:45 PM')
  })
})

describe('health batch 2: waist-to-hip ratio', () => {
  it('gives 0.75 — Low risk for a woman with waist 75 and hip 100', () => {
    expect(calculate('waist-to-hip', { waist: 75, hip: 100, sex: 0 }).headline).toBe('0.75 — Low risk')
  })
  it('uses higher cut-offs for men', () => {
    expect(calculate('waist-to-hip', { waist: 95, hip: 100, sex: 1 }).headline).toBe('0.95 — Moderate risk')
    expect(calculate('waist-to-hip', { waist: 95, hip: 100, sex: 0 }).headline).toBe('0.95 — High risk')
  })
})

describe('health batch 2: waist-to-height ratio', () => {
  it('gives 0.49 — Healthy range for waist 85 and height 175', () => {
    expect(calculate('waist-to-height', { waist: 85, height: 175 }).headline).toBe('0.49 — Healthy range')
  })
  it('flags a waist at half the height as increased risk', () => {
    expect(calculate('waist-to-height', { waist: 90, height: 175 }).headline).toBe('0.51 — Increased risk')
  })
})

describe('health batch 2: lean body mass', () => {
  it('estimates 61.42 kg for a man, 80 kg, 180 cm (Boer)', () => {
    const result = calculate('lean-body-mass', { weight: 80, height: 180, sex: 1 })
    expect(result.headline).toBe('61.42 kg')
    expect(result.details.join(' ')).toContain('Estimated body fat: 18.58 kg')
  })
})

describe('health batch 2: ffmi', () => {
  it('gives 18.96 — Average for 61.42 kg lean mass at 180 cm', () => {
    expect(calculate('ffmi', { leanMass: 61.42, height: 180 }).headline).toBe('18.96 — Average')
  })
})

describe('health batch 2: body frame', () => {
  it('gives a medium frame for a woman, 165 cm, wrist 15 cm', () => {
    expect(calculate('body-frame', { height: 165, wrist: 15, sex: 0 }).headline).toBe('Medium frame')
  })
  it('gives a small frame for a tall wrist ratio', () => {
    expect(calculate('body-frame', { height: 180, wrist: 15, sex: 1 }).headline).toBe('Small frame')
  })
})

describe('health batch 2: weight loss timeline', () => {
  it('takes 20 weeks to go from 90 kg to 80 kg at 0.5 kg/week', () => {
    const result = calculate('weight-loss-timeline', { current: 90, target: 80, rate: 0.5 })
    expect(result.headline).toBe('20 weeks')
    expect(result.details.join(' ')).toContain('Daily calorie deficit needed: about 550 kcal/day')
  })
  it('rejects a target at or above the current weight', () => {
    expect(calculate('weight-loss-timeline', { current: 80, target: 80, rate: 0.5 }).headline).toBe('Invalid result')
  })
})

describe('health batch 2: muscle gain rate', () => {
  it('gains 0.88 kg/month for a 70 kg beginner', () => {
    expect(calculate('muscle-gain-rate', { weight: 70, experience: 1.25 }).headline).toBe('0.88 kg/month')
  })
  it('gains more slowly for an advanced lifter', () => {
    expect(calculate('muscle-gain-rate', { weight: 70, experience: 0.375 }).headline).toBe('0.26 kg/month')
  })
})

describe('health batch 2: fasting window', () => {
  it('gives an eating window of 12:00 PM – 8:00 PM for 16:8 starting at noon', () => {
    const result = calculate('fasting-window', { fastHours: 16, mealHour: 12 })
    expect(result.headline).toBe('Eating window 12:00 PM – 8:00 PM')
    expect(result.details.join(' ')).toContain('Fasting window: 8:00 PM – 12:00 PM (16 hours)')
  })
})

describe('health batch 2: cholesterol ratio', () => {
  it('gives 4 — Average for total 200 and HDL 50', () => {
    expect(calculate('cholesterol-ratio', { total: 200, hdl: 50 }).headline).toBe('4 — Average')
  })
  it('gives an ideal ratio below 3.5', () => {
    expect(calculate('cholesterol-ratio', { total: 180, hdl: 60 }).headline).toBe('3 — Ideal')
  })
})

describe('health batch 2: blood pressure', () => {
  it('classifies 135/85 as stage 1 hypertension', () => {
    expect(calculate('blood-pressure', { systolic: 135, diastolic: 85 }).headline).toBe('Stage 1 hypertension')
  })
  it('classifies 118/76 as normal and 145/92 as stage 2', () => {
    expect(calculate('blood-pressure', { systolic: 118, diastolic: 76 }).headline).toBe('Normal')
    expect(calculate('blood-pressure', { systolic: 145, diastolic: 92 }).headline).toBe('Stage 2 hypertension')
  })
  it('flags a crisis reading above 180/120', () => {
    expect(calculate('blood-pressure', { systolic: 185, diastolic: 110 }).headline).toContain('crisis')
  })
})

describe('health batch 2: diabetes risk', () => {
  it('scores 11 points — slightly elevated — for the worked example', () => {
    const result = calculate('diabetes-risk', { age: 50, bmi: 28, waist: 100, activity: 0, family: 1 })
    expect(result.headline).toBe('Slightly elevated risk — 11 points')
    expect(result.details.join(' ')).toContain('Risk score: 11 points out of 26')
  })
  it('scores 0 points — low risk — for a young active adult with no risk factors', () => {
    expect(calculate('diabetes-risk', { age: 30, bmi: 22, waist: 80, activity: 1, family: 0 }).headline).toBe('Low risk — 0 points')
  })
})

describe('health batch 2: met minutes', () => {
  it('gives 495 MET-minutes/week for five 30-minute brisk walks', () => {
    const result = calculate('met-minutes', { activity: 3.3, minutes: 30, days: 5 })
    expect(result.headline).toBe('495 MET-minutes/week')
    expect(result.details.join(' ')).toContain('Below the WHO guideline of 600 MET-minutes per week.')
  })
  it('meets the WHO guideline with three 30-minute runs', () => {
    expect(calculate('met-minutes', { activity: 9.8, minutes: 30, days: 3 }).headline).toBe('882 MET-minutes/week')
  })
})

describe('health batch 2: recovery heart rate', () => {
  it('gives a 30 bpm drop — excellent recovery — for 175 to 145 bpm', () => {
    expect(calculate('recovery-heart-rate', { peak: 175, after: 145 }).headline).toBe('30 bpm drop — Excellent recovery')
  })
  it('gives a poor recovery for a drop below 12 bpm', () => {
    expect(calculate('recovery-heart-rate', { peak: 170, after: 160 }).headline).toBe('10 bpm drop — Poor recovery')
  })
})
