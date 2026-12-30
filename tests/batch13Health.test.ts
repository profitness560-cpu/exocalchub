import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'maximum-heart-rate', 'training-load', 'sleep', 'fiber-intake', 'sugar-intake',
  'sodium-intake', 'fat-intake', 'carbohydrate-intake', 'meal-calorie',
  'recipe-nutrition', 'healthy-weight-range', 'fitness-progress',
  'workout-duration', 'recovery-time', 'body-mass-index-percentile',
] as const
const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch13Health: registration and duplicates', () => {
  it('registers 15 calculators, unique across 379', () => {
    expect(calculators).toHaveLength(379)
    expect(calculators.filter((c) => c.category === 'health')).toHaveLength(54)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
      expect(get(id).category).toBe('health')
      expect(get(id).explanation).toMatch(/not a substitute for professional medical advice/i)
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

describe('batch13Health: hand-verified samples', () => {
  it('maximum-heart-rate', () => { expect(headline('maximum-heart-rate', { age: 30 })).toBe('187 bpm estimated maximum heart rate') })
  it('training-load', () => { expect(headline('training-load', { duration: 60, rpe: 7, sessions: 4 })).toBe('1,680 training-load units per week') })
  it('sleep', () => { expect(headline('sleep', { actual: 6.5, target: 8, nights: 7 })).toBe('10.5 hours below target per week') })
  it('fiber-intake', () => { expect(headline('fiber-intake', { calories: 2000, current: 20 })).toBe('28 g fiber per day') })
  it('sugar-intake', () => { expect(headline('sugar-intake', { calories: 2000, current: 60 })).toBe('50 g maximum free sugar per day') })
  it('sodium-intake', () => { expect(headline('sodium-intake', { current: 3000, limit: 2300 })).toBe('700 mg above the 2,300 mg daily limit') })
  it('fat-intake', () => { expect(headline('fat-intake', { calories: 2000, percent: 30, current: 50 })).toBe('66.67 g fat per day') })
  it('carbohydrate-intake', () => { expect(headline('carbohydrate-intake', { calories: 2000, percent: 50, current: 220 })).toBe('250 g carbohydrate per day') })
  it('meal-calorie', () => { expect(headline('meal-calorie', { protein: 30, carbs: 50, fat: 20, alcohol: 0 })).toBe('500 calories in this meal') })
  it('recipe-nutrition', () => { expect(headline('recipe-nutrition', { calories: 2000, protein: 100, carbs: 200, fat: 80, servings: 4 })).toBe('500 calories per serving') })
  it('healthy-weight-range', () => { expect(headline('healthy-weight-range', { height: 175 })).toBe('56.66–76.26 kg healthy weight range') })
  it('fitness-progress', () => { expect(headline('fitness-progress', { start: 90, current: 84, goal: 75, direction: 0 })).toBe('40% of the way to your goal') })
  it('workout-duration', () => { expect(headline('workout-duration', { exercises: 5, sets: 3, reps: 10, secondsPerRep: 3, rest: 60 })).toBe('21.5 minutes estimated workout duration') })
  it('recovery-time', () => { expect(headline('recovery-time', { duration: 60, rpe: 8, soreness: 4, since: 10 })).toBe('About 20 hours of recovery window remaining') })
  it('body-mass-index-percentile', () => { expect(headline('body-mass-index-percentile', { weight: 80, height: 180, age: 40, sex: 1 })).toBe('About percentile 45 (simplified adult estimate)') })
})

describe('batch13Health: validation probing', () => {
  it('refuses zero, negative, non-finite and inverted inputs instead of misleading zeros', () => {
    expect(headline('maximum-heart-rate', { age: 0 })).toBe('Invalid result')
    expect(headline('training-load', { duration: 60, rpe: 11, sessions: 4 })).toBe('Invalid result')
    expect(headline('sleep', { actual: 7, target: 0, nights: 7 })).toBe('Invalid result')
    expect(headline('fiber-intake', { calories: 0, current: 20 })).toBe('Invalid result')
    expect(headline('sugar-intake', { calories: 2000, current: -1 })).toBe('Invalid result')
    expect(headline('sodium-intake', { current: 1000, limit: 0 })).toBe('Invalid result')
    expect(headline('fat-intake', { calories: 2000, percent: 101, current: 50 })).toBe('Invalid result')
    expect(headline('carbohydrate-intake', { calories: Number.NaN, percent: 50, current: 220 })).toBe('Invalid result')
    expect(headline('meal-calorie', { protein: 0, carbs: 0, fat: 0, alcohol: 0 })).toBe('Invalid result')
    expect(headline('recipe-nutrition', { calories: 2000, protein: 100, carbs: 200, fat: 80, servings: 0 })).toBe('Invalid result')
    expect(headline('healthy-weight-range', { height: 0 })).toBe('Invalid result')
    expect(headline('fitness-progress', { start: 90, current: 84, goal: 90, direction: 0 })).toBe('Invalid result')
    expect(headline('fitness-progress', { start: 90, current: 84, goal: 100, direction: 0 })).toBe('Invalid result')
    expect(headline('workout-duration', { exercises: 5, sets: 3, reps: 10.5, secondsPerRep: 3, rest: 60 })).toBe('Invalid result')
    expect(headline('recovery-time', { duration: 60, rpe: 8, soreness: 11, since: 10 })).toBe('Invalid result')
    expect(headline('body-mass-index-percentile', { weight: 40, height: 150, age: 12, sex: 1 })).toBe('Invalid result')
  })

  it('uses explicit messages for met targets, surplus, regression and elapsed recovery', () => {
    expect(headline('sleep', { actual: 8, target: 8, nights: 7 })).toBe('You meet your sleep target exactly')
    expect(headline('sleep', { actual: 9, target: 8, nights: 7 })).toBe('7 hours above target per week')
    expect(headline('sodium-intake', { current: 2300, limit: 2300 })).toBe('Exactly at the 2,300 mg daily limit')
    expect(headline('fitness-progress', { start: 90, current: 93, goal: 75, direction: 0 })).toBe('20% behind your starting point')
    expect(headline('fitness-progress', { start: 90, current: 74, goal: 75, direction: 0 })).toBe('Goal reached or exceeded')
    expect(headline('recovery-time', { duration: 60, rpe: 8, soreness: 4, since: 40 })).toBe('Estimated recovery window has passed')
  })
})
