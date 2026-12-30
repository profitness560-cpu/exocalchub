import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'gpa',
  'cgpa',
  'grade',
  'final-grade',
  'exam-score',
  'weighted-grade',
  'grade-point-converter',
  'percentage-grade',
  'class-rank',
  'attendance',
  'study-time',
  'study-schedule',
  'reading-speed',
  'reading-time',
  'word-count',
  'typing-speed',
  'learning-progress',
  'course-grade',
  'semester-gpa',
  'cumulative-gpa',
  'credit-hours',
  'graduation-progress',
  'scholarship-budget',
  'student-loan-repayment',
  'tuition-cost',
  'education-savings',
  'exam-countdown',
  'assignment-deadline',
  'sample-size',
  'scientific-notation',
  'equation-solver',
  'quadratic-equation',
  'algebra',
  'geometry',
  'probability',
] as const

const get = (id: string) => calculatorMap.get(id)!
const calculate = (id: string, values: Record<string, number>) => get(id).calculate(values)

describe('education batch 3: registration and URLs', () => {
  it('registers all 35 new calculators', () => {
    for (const id of NEW_IDS) expect(calculatorMap.has(id)).toBe(true)
  })

  it('gives each new calculator a unique Education-category page', () => {
    const paths = new Set<string>()
    for (const id of NEW_IDS) {
      const calculator = get(id)
      expect(calculator.category).toBe('education')
      expect(calculator.path).toBe(`/calculators/${id}`)
      // Names are non-empty; not every one contains 'Calculator'
      // ('Equation Solver' is a solver, not a calculator by name).
      expect(calculator.name.trim().length).toBeGreaterThan(0)
      expect(calculator.description.trim().length).toBeGreaterThan(0)
      expect(calculator.related.length).toBeGreaterThanOrEqual(1)
      for (const related of calculator.related) expect(calculatorMap.has(related)).toBe(true)
      paths.add(calculator.path)
    }
    expect(paths.size).toBe(35)
    // No path or id collides with an existing calculator.
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
  })

  it('counts 390 calculators in total (362 before batches 14-15 + 28 new) with 35 in Education', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'education')).toHaveLength(35)
  })
})

describe('education batch 3: gpa', () => {
  it('gives 3.31 GPA for A/B/A/C over 3, 3, 4 and 3 credits on the 4.0 scale', () => {
    const result = calculate('gpa', { scale: 4, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3 })
    expect(result.headline).toBe('3.31 GPA')
    expect(result.details.join(' ')).toContain('Total credits: 13')
    expect(result.details.join(' ')).toContain('Grade points earned: 43')
  })
  it('rescales the same grades to 8.27 GPA on the 10.0 scale and 4.13 GPA on the 5.0 scale', () => {
    const values = { grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3 }
    expect(calculate('gpa', { ...values, scale: 10 }).headline).toBe('8.27 GPA')
    expect(calculate('gpa', { ...values, scale: 5 }).headline).toBe('4.13 GPA')
  })
  it('ignores a 0-credit course', () => {
    expect(calculate('gpa', { scale: 4, grade1: 4, credits1: 0, grade2: 3, credits2: 3, grade3: 0, credits3: 0, grade4: 0, credits4: 0 }).headline).toBe('3 GPA')
  })
  it('gives 0 GPA for all F grades with credits', () => {
    expect(calculate('gpa', { scale: 4, grade1: 0, credits1: 3, grade2: 0, credits2: 3, grade3: 0, credits3: 3, grade4: 0, credits4: 3 }).headline).toBe('0 GPA')
  })
  it('rejects a GPA with zero total credits', () => {
    expect(calculate('gpa', { scale: 4, grade1: 4, credits1: 0, grade2: 3, credits2: 0, grade3: 4, credits3: 0, grade4: 2, credits4: 0 }).headline).toBe('Invalid result')
  })
  it('offers the 4.0, 5.0 and 10.0 scales and the five letter grades', () => {
    expect(get('gpa').fields.find((f) => f.id === 'scale')?.options?.map((o) => o.value)).toEqual([4, 5, 10])
    expect(get('gpa').fields.find((f) => f.id === 'grade1')?.options?.map((o) => o.value)).toEqual([4, 3, 2, 1, 0])
  })
})

describe('education batch 3: cgpa', () => {
  it('gives 3.55 CGPA for four semesters totalling 60 credits', () => {
    const result = calculate('cgpa', { scale: 4, gpa1: 3.5, credits1: 15, gpa2: 3.8, credits2: 15, gpa3: 3.2, credits3: 12, gpa4: 3.6, credits4: 18 })
    expect(result.headline).toBe('3.55 CGPA')
    expect(result.details.join(' ')).toContain('Total credits: 60')
  })
  it('rescales the same semesters to 8.86 CGPA on the 10.0 scale', () => {
    expect(calculate('cgpa', { scale: 10, gpa1: 3.5, credits1: 15, gpa2: 3.8, credits2: 15, gpa3: 3.2, credits3: 12, gpa4: 3.6, credits4: 18 }).headline).toBe('8.86 CGPA')
  })
  it('gives a perfect 4 CGPA for straight 4.0 semesters', () => {
    expect(calculate('cgpa', { scale: 4, gpa1: 4, credits1: 15, gpa2: 4, credits2: 15, gpa3: 4, credits3: 12, gpa4: 4, credits4: 18 }).headline).toBe('4 CGPA')
  })
  it('rejects a semester GPA above the chosen scale', () => {
    expect(calculate('cgpa', { scale: 4, gpa1: 4.5, credits1: 15, gpa2: 3.8, credits2: 15, gpa3: 3.2, credits3: 12, gpa4: 3.6, credits4: 18 }).headline).toBe('Invalid result')
  })
  it('rejects a CGPA with zero total credits', () => {
    expect(calculate('cgpa', { scale: 4, gpa1: 3.5, credits1: 0, gpa2: 3.8, credits2: 0, gpa3: 3.2, credits3: 0, gpa4: 3.6, credits4: 0 }).headline).toBe('Invalid result')
  })
  it('offers the 4.0 and 10.0 scales', () => {
    expect(get('cgpa').fields.find((f) => f.id === 'scale')?.options?.map((o) => o.value)).toEqual([4, 10])
  })
})

describe('education batch 3: grade', () => {
  it('gives B — 85% for 85 out of 100 on the Standard scale', () => {
    const result = calculate('grade', { earned: 85, total: 100, scale: 0 })
    expect(result.headline).toBe('B — 85%')
    expect(result.details.join(' ')).toContain('Pass')
  })
  it('gives A — 85% for the same marks on the UK scale', () => {
    expect(calculate('grade', { earned: 85, total: 100, scale: 1 }).headline).toBe('A — 85%')
  })
  it('gives B — 65% on the UK scale and D — 65% on the Standard scale', () => {
    expect(calculate('grade', { earned: 65, total: 100, scale: 1 }).headline).toBe('B — 65%')
    expect(calculate('grade', { earned: 65, total: 100, scale: 0 }).headline).toBe('D — 65%')
  })
  it('fails 55% on the Standard scale and 35% on the UK scale', () => {
    expect(calculate('grade', { earned: 55, total: 100, scale: 0 }).headline).toBe('F — 55%')
    expect(calculate('grade', { earned: 35, total: 100, scale: 1 }).headline).toBe('F — 35%')
  })
  it('gives A — 100% for full marks', () => {
    expect(calculate('grade', { earned: 100, total: 100, scale: 0 }).headline).toBe('A — 100%')
  })
  it('rejects zero total marks and marks above the total', () => {
    expect(calculate('grade', { earned: 50, total: 0, scale: 0 }).headline).toBe('Invalid result')
    expect(calculate('grade', { earned: 110, total: 100, scale: 0 }).headline).toBe('Invalid result')
  })
  it('requires the marks earned field', () => {
    const { errors } = validateFieldValues(get('grade'), { earned: '', total: '100', scale: '0' })
    expect(errors.earned).toBe('Enter marks earned.')
  })
  it('offers the Standard and UK scales', () => {
    expect(get('grade').fields.find((f) => f.id === 'scale')?.options?.map((o) => o.value)).toEqual([0, 1])
  })
})

describe('education batch 3: final-grade', () => {
  it('needs 96.67% on the final for 80% now, a 30% exam and an 85% target', () => {
    const result = calculate('final-grade', { current: 80, weight: 30, target: 85 })
    expect(result.headline).toBe('96.67% needed on the final exam')
    expect(result.details.join(' ')).toContain('Target grade: 85%')
  })
  it('needs exactly 100% on the final for 80% now, a 50% exam and a 90% target', () => {
    expect(calculate('final-grade', { current: 80, weight: 50, target: 90 }).headline).toBe('100% needed on the final exam')
  })
  it('says the target is not achievable when 170% would be needed', () => {
    const result = calculate('final-grade', { current: 70, weight: 20, target: 90 })
    expect(result.headline).toBe('170% needed — not achievable')
    expect(result.details.join(' ')).toContain('above the maximum score of 100%')
  })
  it('says the target is already reached when the current grade covers it', () => {
    const result = calculate('final-grade', { current: 90, weight: 50, target: 40 })
    expect(result.headline).toBe('Target already reached')
    expect(result.details.join(' ')).toContain('leaves you at 45%')
  })
  it('rejects a final exam weight of 0%', () => {
    expect(calculate('final-grade', { current: 80, weight: 0, target: 85 }).headline).toBe('Invalid result')
  })
  it('requires the current grade field', () => {
    const { errors } = validateFieldValues(get('final-grade'), { current: '', weight: '30', target: '85' })
    expect(errors.current).toBe('Enter current grade.')
  })
})

describe('education batch 3: exam-score', () => {
  it('gives 85% — B for 17 out of 20 at 5 marks per question', () => {
    const result = calculate('exam-score', { correct: 17, total: 20, marks: 5 })
    expect(result.headline).toBe('85% — B')
    expect(result.details.join(' ')).toContain('Total marks: 85 out of 100')
  })
  it('gives 100% — A for a perfect paper', () => {
    expect(calculate('exam-score', { correct: 20, total: 20, marks: 5 }).headline).toBe('100% — A')
  })
  it('gives 0% — F for no correct answers', () => {
    expect(calculate('exam-score', { correct: 0, total: 20, marks: 5 }).headline).toBe('0% — F')
  })
  it('rejects more correct answers than total questions', () => {
    expect(calculate('exam-score', { correct: 21, total: 20, marks: 5 }).headline).toBe('Invalid result')
  })
  it('rejects zero total questions', () => {
    expect(calculate('exam-score', { correct: 0, total: 0, marks: 5 }).headline).toBe('Invalid result')
  })
})

describe('education batch 3: weighted-grade', () => {
  it('gives 85% for scores 90/80/95/70/85 weighted 30/25/20/15/10', () => {
    const result = calculate('weighted-grade', { score1: 90, weight1: 30, score2: 80, weight2: 25, score3: 95, weight3: 20, score4: 70, weight4: 15, score5: 85, weight5: 10 })
    expect(result.headline).toBe('85%')
    expect(result.details.join(' ')).toContain('Item 1: 90% × 30% weight = 27 points')
    expect(result.details.join(' ')).toContain('Item 4: 70% × 15% weight = 10.5 points')
  })
  it('gives 0% when every score is zero', () => {
    expect(calculate('weighted-grade', { score1: 0, weight1: 30, score2: 0, weight2: 25, score3: 0, weight3: 20, score4: 0, weight4: 15, score5: 0, weight5: 10 }).headline).toBe('0%')
  })
  it('gives 100% when every score is 100', () => {
    expect(calculate('weighted-grade', { score1: 100, weight1: 30, score2: 100, weight2: 25, score3: 100, weight3: 20, score4: 100, weight4: 15, score5: 100, weight5: 10 }).headline).toBe('100%')
  })
  it('rejects weights that add up to 90% instead of 100%', () => {
    expect(calculate('weighted-grade', { score1: 90, weight1: 30, score2: 80, weight2: 25, score3: 95, weight3: 20, score4: 70, weight4: 15, score5: 85, weight5: 0 }).headline).toBe('Invalid result')
  })
  it('rejects weights that add up to 110%', () => {
    expect(calculate('weighted-grade', { score1: 90, weight1: 40, score2: 80, weight2: 25, score3: 95, weight3: 20, score4: 70, weight4: 15, score5: 85, weight5: 10 }).headline).toBe('Invalid result')
  })
})

describe('education batch 3: grade-point-converter', () => {
  it('converts 3.5 on the 4.0 scale to 8.75 on the 10 scale', () => {
    const result = calculate('grade-point-converter', { value: 3.5, fromScale: 4, toScale: 10 })
    expect(result.headline).toBe('8.75 on the 10 scale')
    expect(result.details.join(' ')).toContain('3.5 on the 4.0 scale = 8.75 on the 10.0 scale')
  })
  it('converts 3.5 on the 4.0 scale to 87.5%', () => {
    expect(calculate('grade-point-converter', { value: 3.5, fromScale: 4, toScale: 100 }).headline).toBe('87.5%')
  })
  it('converts 87.5% back to 3.5 on the 4.0 scale', () => {
    expect(calculate('grade-point-converter', { value: 87.5, fromScale: 100, toScale: 4 }).headline).toBe('3.5 on the 4 scale')
  })
  it('leaves the value unchanged when both scales match', () => {
    expect(calculate('grade-point-converter', { value: 3.5, fromScale: 4, toScale: 4 }).headline).toBe('3.5 on the 4 scale')
  })
  it('rejects a value above the source scale', () => {
    expect(calculate('grade-point-converter', { value: 4.5, fromScale: 4, toScale: 10 }).headline).toBe('Invalid result')
  })
  it('offers the 4.0, 5.0, 10.0 and percentage scales on both dropdowns', () => {
    expect(get('grade-point-converter').fields.find((f) => f.id === 'fromScale')?.options?.map((o) => o.value)).toEqual([4, 5, 10, 100])
    expect(get('grade-point-converter').fields.find((f) => f.id === 'toScale')?.options?.map((o) => o.value)).toEqual([4, 5, 10, 100])
  })
})

describe('education batch 3: percentage-grade', () => {
  it('gives 85% — B for 85 out of 100 on the Standard scale', () => {
    const result = calculate('percentage-grade', { earned: 85, total: 100, scale: 0 })
    expect(result.headline).toBe('85% — B')
    expect(result.details.join(' ')).toContain('Letter grade on the Standard scale: B')
  })
  it('gives 65% — B on the UK scale and 65% — D on the Standard scale', () => {
    expect(calculate('percentage-grade', { earned: 65, total: 100, scale: 1 }).headline).toBe('65% — B')
    expect(calculate('percentage-grade', { earned: 65, total: 100, scale: 0 }).headline).toBe('65% — D')
  })
  it('gives 0% — F for no marks earned', () => {
    expect(calculate('percentage-grade', { earned: 0, total: 100, scale: 0 }).headline).toBe('0% — F')
  })
  it('gives 100% — A for full marks', () => {
    expect(calculate('percentage-grade', { earned: 100, total: 100, scale: 1 }).headline).toBe('100% — A')
  })
  it('rejects zero total marks and marks above the total', () => {
    expect(calculate('percentage-grade', { earned: 50, total: 0, scale: 0 }).headline).toBe('Invalid result')
    expect(calculate('percentage-grade', { earned: 101, total: 100, scale: 0 }).headline).toBe('Invalid result')
  })
  it('offers the Standard and UK scales', () => {
    expect(get('percentage-grade').fields.find((f) => f.id === 'scale')?.options?.map((o) => o.value)).toEqual([0, 1])
  })
})

describe('education batch 3: class-rank', () => {
  it('estimates rank 11 of 200 for a 3.8 GPA against a 3.0 average', () => {
    const result = calculate('class-rank', { gpa: 3.8, average: 3.0, size: 200 })
    expect(result.headline).toBe('Estimated rank 11 of 200')
    expect(result.details.join(' ')).toContain('above about 94.52% of the class')
  })
  it('estimates rank 100 of 200 for a GPA exactly at the class average', () => {
    expect(calculate('class-rank', { gpa: 3.0, average: 3.0, size: 200 }).headline).toBe('Estimated rank 100 of 200')
  })
  it('estimates rank 168 of 200 for a 2.5 GPA against a 3.0 average', () => {
    expect(calculate('class-rank', { gpa: 2.5, average: 3.0, size: 200 }).headline).toBe('Estimated rank 168 of 200')
  })
  it('estimates rank 5 of 200 for a 4.0 GPA against a 3.0 average', () => {
    expect(calculate('class-rank', { gpa: 4.0, average: 3.0, size: 200 }).headline).toBe('Estimated rank 5 of 200')
  })
  it('never estimates a rank below 1', () => {
    expect(calculate('class-rank', { gpa: 10, average: 3.0, size: 200 }).headline).toBe('Estimated rank 1 of 200')
  })
  it('rejects a class size of zero', () => {
    expect(calculate('class-rank', { gpa: 3.8, average: 3.0, size: 0 }).headline).toBe('Invalid result')
  })
})

describe('education batch 3: attendance', () => {
  it('gives 83.33% attendance for 25 out of 30 classes with 3 missable', () => {
    const result = calculate('attendance', { attended: 25, total: 30, target: 75 })
    expect(result.headline).toBe('83.33% attendance')
    expect(result.details.join(' ')).toContain('You can miss 3 more classes and still stay at or above 75% attendance.')
  })
  it('needs 10 more classes in a row for 20 out of 30 against a 75% target', () => {
    const result = calculate('attendance', { attended: 20, total: 30, target: 75 })
    expect(result.headline).toBe('66.67% attendance')
    expect(result.details.join(' ')).toContain('Attend 10 more classes in a row to reach 75% attendance.')
  })
  it('gives 100% attendance for a perfect record with nothing missable', () => {
    const result = calculate('attendance', { attended: 30, total: 30, target: 75 })
    expect(result.headline).toBe('100% attendance')
    expect(result.details.join(' ')).toContain('You can miss 10 more classes')
  })
  it('gives 0% attendance for no classes attended', () => {
    expect(calculate('attendance', { attended: 0, total: 30, target: 75 }).headline).toBe('0% attendance')
  })
  it('rejects more classes attended than total classes', () => {
    expect(calculate('attendance', { attended: 31, total: 30, target: 75 }).headline).toBe('Invalid result')
  })
  it('rejects zero total classes', () => {
    expect(calculate('attendance', { attended: 0, total: 0, target: 75 }).headline).toBe('Invalid result')
  })
  it('defaults the target to 75%', () => {
    expect(get('attendance').fields.find((f) => f.id === 'target')?.defaultValue).toBe('75')
  })
  it('requires the classes attended field', () => {
    const { errors } = validateFieldValues(get('attendance'), { attended: '', total: '30', target: '75' })
    expect(errors.attended).toBe('Enter classes attended.')
  })
})

describe('education batch 3: study-time', () => {
  it('takes 4.5 hours for 6 topics at 45 minutes each', () => {
    const result = calculate('study-time', { topics: 6, minutesPerTopic: 45 })
    expect(result.headline).toBe('4.5 hours')
    expect(result.details.join(' ')).toContain('Total study time: 270 minutes')
  })
  it('takes 0.5 hours for a single 30-minute topic', () => {
    expect(calculate('study-time', { topics: 1, minutesPerTopic: 30 }).headline).toBe('0.5 hours')
  })
  it('rejects zero topics or zero minutes per topic', () => {
    expect(calculate('study-time', { topics: 0, minutesPerTopic: 45 }).headline).toBe('Invalid result')
    expect(calculate('study-time', { topics: 6, minutesPerTopic: 0 }).headline).toBe('Invalid result')
  })
  it('requires both fields', () => {
    const { errors } = validateFieldValues(get('study-time'), { topics: '', minutesPerTopic: '45' })
    expect(errors.topics).toBe('Enter number of topics.')
  })
})

describe('education batch 3: study-schedule', () => {
  it('gives 2 hours per day for 10 hours over 5 days, with a 5-day plan', () => {
    const result = calculate('study-schedule', { hours: 10, days: 5 })
    expect(result.headline).toBe('2 hours per day')
    expect(result.steps).toEqual(['Day 1: 2 hours', 'Day 2: 2 hours', 'Day 3: 2 hours', 'Day 4: 2 hours', 'Day 5: 2 hours'])
  })
  it('gives a single-day plan when the exam is tomorrow', () => {
    const result = calculate('study-schedule', { hours: 6, days: 1 })
    expect(result.headline).toBe('6 hours per day')
    expect(result.steps).toEqual(['Day 1: 6 hours'])
  })
  it('rejects zero days until the exam', () => {
    expect(calculate('study-schedule', { hours: 10, days: 0 }).headline).toBe('Invalid result')
  })
  it('requires both fields', () => {
    const { errors } = validateFieldValues(get('study-schedule'), { hours: '10', days: '' })
    expect(errors.days).toBe('Enter days until the exam.')
  })
})

describe('education batch 3: reading-speed', () => {
  it('gives 200 words per minute for 1,200 words in 6 minutes', () => {
    const result = calculate('reading-speed', { words: 1200, minutes: 6 })
    expect(result.headline).toBe('200 words per minute')
    expect(result.details.join(' ')).toContain('Reading level: Average')
  })
  it('flags a slow reader below 150 words per minute', () => {
    expect(calculate('reading-speed', { words: 600, minutes: 6 }).headline).toBe('100 words per minute')
    expect(calculate('reading-speed', { words: 600, minutes: 6 }).details.join(' ')).toContain('Reading level: Below average')
  })
  it('flags a fast reader above 250 words per minute', () => {
    const result = calculate('reading-speed', { words: 1800, minutes: 6 })
    expect(result.headline).toBe('300 words per minute')
    expect(result.details.join(' ')).toContain('Reading level: Above average')
  })
  it('rejects zero minutes', () => {
    expect(calculate('reading-speed', { words: 1200, minutes: 0 }).headline).toBe('Invalid result')
  })
  it('requires both fields', () => {
    const { errors } = validateFieldValues(get('reading-speed'), { words: '', minutes: '6' })
    expect(errors.words).toBe('Enter words read.')
  })
})

describe('education batch 3: reading-time', () => {
  it('takes 2 hours 30 minutes for 37,500 words at 250 words per minute', () => {
    const result = calculate('reading-time', { words: 37500, wpm: 250 })
    expect(result.headline).toBe('2 hours 30 minutes')
    expect(result.details.join(' ')).toContain('Total: 150 minutes')
  })
  it('gives minutes only for a short text', () => {
    expect(calculate('reading-time', { words: 5000, wpm: 200 }).headline).toBe('25 minutes')
  })
  it('gives whole hours with no leftover minutes', () => {
    expect(calculate('reading-time', { words: 30000, wpm: 250 }).headline).toBe('2 hours')
  })
  it('rejects a reading speed of zero', () => {
    expect(calculate('reading-time', { words: 37500, wpm: 0 }).headline).toBe('Invalid result')
  })
  it('requires both fields', () => {
    const { errors } = validateFieldValues(get('reading-time'), { words: '37500', wpm: '' })
    expect(errors.wpm).toBe('Enter reading speed.')
  })
})

describe('education batch 3: word-count', () => {
  it('counts 4 words in "The quick brown fox"', () => {
    const result = calculate('word-count', { text: 'The quick brown fox' } as unknown as Record<string, number>)
    expect(result.headline).toBe('4 words')
    expect(result.details.join(' ')).toContain('Characters: 19')
    expect(result.details.join(' ')).toContain('Characters without spaces: 16')
  })
  it('counts 9 words in the worked example sentence', () => {
    const result = calculate('word-count', { text: 'The quick brown fox jumps over the lazy dog' } as unknown as Record<string, number>)
    expect(result.headline).toBe('9 words')
    expect(result.details.join(' ')).toContain('Characters: 43')
    expect(result.details.join(' ')).toContain('Characters without spaces: 35')
  })
  it('ignores extra whitespace between words', () => {
    expect(calculate('word-count', { text: '  hello   world  ' } as unknown as Record<string, number>).headline).toBe('2 words')
  })
  it('rejects empty text', () => {
    expect(calculate('word-count', { text: '   ' } as unknown as Record<string, number>).headline).toBe('Invalid result')
    const { errors } = validateFieldValues(get('word-count'), { text: '' })
    // Empty input never reaches the field's validate hook: the validator
    // produces its generic label-based message for empty fields.
    expect(errors.text).toBe('Enter text to count.')
  })
})

describe('education batch 3: typing-speed', () => {
  it('gives 60 words per minute at 98% accuracy for 300 words in 5 minutes with 6 errors', () => {
    const result = calculate('typing-speed', { words: 300, minutes: 5, errors: 6 })
    expect(result.headline).toBe('60 words per minute')
    expect(result.details.join(' ')).toContain('Accuracy: 98%')
  })
  it('gives 100% accuracy with no errors', () => {
    const result = calculate('typing-speed', { words: 200, minutes: 4, errors: 0 })
    expect(result.headline).toBe('50 words per minute')
    expect(result.details.join(' ')).toContain('Accuracy: 100%')
  })
  it('rejects zero minutes', () => {
    expect(calculate('typing-speed', { words: 300, minutes: 0, errors: 0 }).headline).toBe('Invalid result')
  })
  it('rejects more errors than words typed', () => {
    expect(calculate('typing-speed', { words: 10, minutes: 1, errors: 11 }).headline).toBe('Invalid result')
  })
  it('requires all three fields', () => {
    const { errors } = validateFieldValues(get('typing-speed'), { words: '300', minutes: '', errors: '6' })
    expect(errors.minutes).toBe('Enter time.')
  })
})

describe('education batch 3: learning-progress', () => {
  it('is 66.67% complete with 8 of 12 modules done at 3 hours each', () => {
    const result = calculate('learning-progress', { completed: 8, total: 12, hoursPerModule: 3 })
    expect(result.headline).toBe('66.67% complete')
    expect(result.details.join(' ')).toContain('Modules remaining: 4 of 12')
    expect(result.details.join(' ')).toContain('Estimated time to finish: 12 hours')
  })
  it('is 100% complete when every module is done', () => {
    const result = calculate('learning-progress', { completed: 12, total: 12, hoursPerModule: 3 })
    expect(result.headline).toBe('100% complete')
    expect(result.details.join(' ')).toContain('Estimated time to finish: 0 hours')
  })
  it('is 0% complete before starting', () => {
    expect(calculate('learning-progress', { completed: 0, total: 10, hoursPerModule: 2 }).headline).toBe('0% complete')
  })
  it('rejects more modules completed than the total', () => {
    expect(calculate('learning-progress', { completed: 13, total: 12, hoursPerModule: 3 }).headline).toBe('Invalid result')
  })
  it('requires all three fields', () => {
    const { errors } = validateFieldValues(get('learning-progress'), { completed: '8', total: '', hoursPerModule: '3' })
    expect(errors.total).toBe('Enter total modules.')
  })
})

describe('education batch 3: course-grade', () => {
  it('gives 88.7% for assignments 90/30, quizzes 85/20, exams 88/40, participation 95/10', () => {
    const result = calculate('course-grade', { assignAvg: 90, assignWeight: 30, quizAvg: 85, quizWeight: 20, examAvg: 88, examWeight: 40, partAvg: 95, partWeight: 10 })
    expect(result.headline).toBe('88.7%')
    expect(result.details.join(' ')).toContain('Assignments contribute 27 points')
    expect(result.details.join(' ')).toContain('Exams contribute 35.2 points')
  })
  it('gives 100% when every category average is 100', () => {
    expect(calculate('course-grade', { assignAvg: 100, assignWeight: 30, quizAvg: 100, quizWeight: 20, examAvg: 100, examWeight: 40, partAvg: 100, partWeight: 10 }).headline).toBe('100%')
  })
  it('rejects weights that do not add up to 100%', () => {
    const result = calculate('course-grade', { assignAvg: 90, assignWeight: 30, quizAvg: 85, quizWeight: 20, examAvg: 88, examWeight: 40, partAvg: 95, partWeight: 5 })
    expect(result.headline).toBe('Invalid result')
    expect(result.details.join(' ')).toContain('95%')
  })
  it('requires all eight fields', () => {
    const { errors } = validateFieldValues(get('course-grade'), { assignAvg: '90', assignWeight: '', quizAvg: '85', quizWeight: '20', examAvg: '88', examWeight: '40', partAvg: '95', partWeight: '10' })
    expect(errors.assignWeight).toBe('Enter assignments weight.')
  })
})

describe('education batch 3: semester-gpa', () => {
  it('gives semester GPA 3.31 and new CGPA 3.23 for A/B/A/C over 13 credits from a 3.2 CGPA on 30 credits', () => {
    const result = calculate('semester-gpa', { cgpa: 3.2, completedCredits: 30, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3 })
    expect(result.headline).toBe('Semester GPA 3.31 — new CGPA 3.23')
    expect(result.details.join(' ')).toContain('Semester grade points: 43')
  })
  it('gives a new CGPA equal to the semester GPA in the first semester', () => {
    expect(calculate('semester-gpa', { cgpa: 0, completedCredits: 0, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3 }).headline).toBe('Semester GPA 3.31 — new CGPA 3.31')
  })
  it('rejects a semester with no credits', () => {
    expect(calculate('semester-gpa', { cgpa: 3.2, completedCredits: 30, grade1: 4, credits1: 0, grade2: 3, credits2: 0, grade3: 4, credits3: 0, grade4: 2, credits4: 0 }).headline).toBe('Invalid result')
  })
  it('offers A to F grades worth 4 to 0 points', () => {
    expect(get('semester-gpa').fields.find((f) => f.id === 'grade1')?.options?.map((o) => o.value)).toEqual([4, 3, 2, 1, 0])
    expect(get('semester-gpa').fields.find((f) => f.id === 'grade1')?.options?.map((o) => o.label)).toEqual(['A (4.0)', 'B (3.0)', 'C (2.0)', 'D (1.0)', 'F (0.0)'])
  })
  it('requires the current CGPA', () => {
    const { errors } = validateFieldValues(get('semester-gpa'), { cgpa: '', completedCredits: '30', grade1: '4', credits1: '3', grade2: '3', credits2: '3', grade3: '4', credits3: '4', grade4: '2', credits4: '3' })
    expect(errors.cgpa).toBe('Enter current cgpa.')
  })
})

describe('education batch 3: cumulative-gpa', () => {
  it('gives 3.35 for A/B/A/C/B/A over 20 credits on the 4.0 scale', () => {
    const result = calculate('cumulative-gpa', { scale: 4, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3, grade5: 3, credits5: 4, grade6: 4, credits6: 3 })
    expect(result.headline).toBe('3.35')
    expect(result.details.join(' ')).toContain('Total grade points: 67')
    expect(result.details.join(' ')).toContain('Total credits: 20')
  })
  it('rescales 3.35 to 4.19 on the 5.0 scale', () => {
    expect(calculate('cumulative-gpa', { scale: 5, grade1: 4, credits1: 3, grade2: 3, credits2: 3, grade3: 4, credits3: 4, grade4: 2, credits4: 3, grade5: 3, credits5: 4, grade6: 4, credits6: 3 }).headline).toBe('4.19')
  })
  it('gives 4 for straight A grades', () => {
    expect(calculate('cumulative-gpa', { scale: 4, grade1: 4, credits1: 3, grade2: 4, credits2: 3, grade3: 4, credits3: 4, grade4: 4, credits4: 3, grade5: 4, credits5: 4, grade6: 4, credits6: 3 }).headline).toBe('4')
  })
  it('rejects a course list with no credits', () => {
    expect(calculate('cumulative-gpa', { scale: 4, grade1: 4, credits1: 0, grade2: 3, credits2: 0, grade3: 4, credits3: 0, grade4: 2, credits4: 0, grade5: 3, credits5: 0, grade6: 4, credits6: 0 }).headline).toBe('Invalid result')
  })
  it('offers 4.0, 5.0 and 10.0 scales', () => {
    expect(get('cumulative-gpa').fields.find((f) => f.id === 'scale')?.options?.map((o) => o.value)).toEqual([4, 5, 10])
  })
})

describe('education batch 3: credit-hours', () => {
  it('totals 15 credit hours for 3, 4, 3 and 5 credits with 30–45 study hours a week', () => {
    const result = calculate('credit-hours', { credits1: 3, credits2: 4, credits3: 3, credits4: 5 })
    expect(result.headline).toBe('15 credit hours')
    expect(result.details.join(' ')).toContain('Estimated study time: 30–45 hours per week')
    expect(result.details.join(' ')).toContain('rule of thumb is 2-3 study hours per credit hour per week')
  })
  it('totals 12 credit hours for four 3-credit courses', () => {
    expect(calculate('credit-hours', { credits1: 3, credits2: 3, credits3: 3, credits4: 3 }).headline).toBe('12 credit hours')
  })
  it('rejects a total of 0 credit hours', () => {
    const result = calculate('credit-hours', { credits1: 0, credits2: 0, credits3: 0, credits4: 0 })
    expect(result.headline).toBe('Invalid result')
    expect(result.details.join(' ')).toContain('at least one course with credits above 0')
  })
  it('requires all four course fields', () => {
    const { errors } = validateFieldValues(get('credit-hours'), { credits1: '3', credits2: '', credits3: '3', credits4: '5' })
    expect(errors.credits2).toBe('Enter course 2 credits.')
  })
})

describe('education batch 3: graduation-progress', () => {
  it('gives 62.5% complete with 45 credits and 3 semesters left for 75 of 120 credits at 15 per semester', () => {
    const result = calculate('graduation-progress', { earned: 75, required: 120, perSemester: 15 })
    expect(result.headline).toBe('62.5% complete')
    expect(result.details.join(' ')).toContain('Remaining credits: 45')
    expect(result.details.join(' ')).toContain('Semesters remaining: 3')
  })
  it('rounds a part semester up to a whole semester', () => {
    const result = calculate('graduation-progress', { earned: 119, required: 120, perSemester: 15 })
    expect(result.headline).toBe('99.17% complete')
    expect(result.details.join(' ')).toContain('Semesters remaining: 1')
  })
  it('reports requirements met when all credits are earned', () => {
    const result = calculate('graduation-progress', { earned: 120, required: 120, perSemester: 15 })
    expect(result.headline).toBe('100% — requirements met')
    expect(result.details.join(' ')).toContain('Remaining credits: 0')
  })
  it('omits the semesters estimate when credits per semester is 0', () => {
    const result = calculate('graduation-progress', { earned: 75, required: 120, perSemester: 0 })
    expect(result.headline).toBe('62.5% complete')
    expect(result.details.join(' ')).not.toContain('Semesters remaining')
    expect(result.details.join(' ')).toContain('Remaining credits: 45')
  })
  it('requires the total credits required', () => {
    const { errors } = validateFieldValues(get('graduation-progress'), { earned: '75', required: '', perSemester: '15' })
    expect(errors.required).toBe('Enter total credits required.')
  })
})

describe('education batch 3: scholarship-budget', () => {
  it('leaves $12,000 still needed and $250 a month to save over 4 years', () => {
    const result = calculate('scholarship-budget', { totalCost: 40000, scholarship: 20000, otherAid: 8000, years: 4 })
    expect(result.headline).toBe('$12,000.00 still needed')
    expect(result.details.join(' ')).toContain('Save $250.00 a month for 4 years')
  })
  it('shows $0 still needed when aid covers the whole cost, with the surplus noted', () => {
    const result = calculate('scholarship-budget', { totalCost: 10000, scholarship: 12000, otherAid: 0, years: 2 })
    expect(result.headline).toBe('$0.00 still needed')
    expect(result.details.join(' ')).toContain('You have $2,000.00 more aid than the total cost.')
  })
  it('needs $833.33 a month when there is no aid at all', () => {
    const result = calculate('scholarship-budget', { totalCost: 10000, scholarship: 0, otherAid: 0, years: 1 })
    expect(result.headline).toBe('$10,000.00 still needed')
    expect(result.details.join(' ')).toContain('Save $833.33 a month')
  })
  it('rejects a total cost of $0', () => {
    expect(calculate('scholarship-budget', { totalCost: 0, scholarship: 0, otherAid: 0, years: 4 }).headline).toBe('Invalid result')
  })
  it('requires the total cost field', () => {
    const { errors } = validateFieldValues(get('scholarship-budget'), { totalCost: '', scholarship: '20000', otherAid: '8000', years: '4' })
    expect(errors.totalCost).toBe('Enter total education cost.')
  })
})

describe('education batch 3: student-loan-repayment', () => {
  it('charges $222.04 a month for a $20,000 loan at 6% over 10 years', () => {
    const result = calculate('student-loan-repayment', { principal: 20000, rate: 6, years: 10 })
    expect(result.headline).toBe('$222.04 / month')
    expect(result.details.join(' ')).toContain('Total paid: $26,644.92')
    expect(result.details.join(' ')).toContain('Total interest: $6,644.92')
  })
  it('charges $1,000 a month with no interest', () => {
    expect(calculate('student-loan-repayment', { principal: 12000, rate: 0, years: 1 }).headline).toBe('$1,000.00 / month')
  })
  it('uses the same loan fields as the loan calculator', () => {
    expect(get('student-loan-repayment').fields.map((f) => f.id)).toEqual(['principal', 'rate', 'years'])
    expect(get('student-loan-repayment').fields.find((f) => f.id === 'principal')?.label).toBe('Loan amount')
    expect(get('student-loan-repayment').fields.find((f) => f.id === 'years')?.label).toBe('Repayment term')
  })
  it('requires all three fields', () => {
    const { errors } = validateFieldValues(get('student-loan-repayment'), { principal: '20000', rate: '', years: '10' })
    expect(errors.rate).toBe('Enter annual interest rate.')
  })
})

describe('education batch 3: tuition-cost', () => {
  it('costs $52,000 in total for $400 a credit, 30 credits a year, $1,000 fees, 4 years', () => {
    const result = calculate('tuition-cost', { costPerCredit: 400, credits: 30, fees: 1000, years: 4 })
    expect(result.headline).toBe('$52,000.00')
    expect(result.details.join(' ')).toContain('Cost per year: $13,000.00')
    expect(result.details.join(' ')).toContain('Tuition per year: $12,000.00 at $400.00 per credit')
  })
  it('costs $0 in fees when no fees are charged', () => {
    const result = calculate('tuition-cost', { costPerCredit: 100, credits: 10, fees: 0, years: 1 })
    expect(result.headline).toBe('$1,000.00')
  })
  it('rejects a cost per credit of $0', () => {
    expect(calculate('tuition-cost', { costPerCredit: 0, credits: 30, fees: 1000, years: 4 }).headline).toBe('Invalid result')
  })
  it('rejects zero years of study', () => {
    expect(calculate('tuition-cost', { costPerCredit: 400, credits: 30, fees: 1000, years: 0 }).headline).toBe('Invalid result')
  })
})

describe('education batch 3: education-savings', () => {
  it('grows $1,000 plus $200 a month at 5% over 10 years to $32,685.35', () => {
    const result = calculate('education-savings', { principal: 1000, monthlyContributions: 200, rate: 5, years: 10 })
    expect(result.headline).toBe('$32,685.35')
    expect(result.details.join(' ')).toContain('Growth: $7,685.35')
  })
  it('holds $0 with no deposit, no saving and no return', () => {
    expect(calculate('education-savings', { principal: 0, monthlyContributions: 0, rate: 5, years: 10 }).headline).toBe('$0.00')
  })
  it('grows from monthly saving alone with a $0 initial deposit', () => {
    expect(calculate('education-savings', { principal: 0, monthlyContributions: 150, rate: 7, years: 10 }).headline).toBe('$25,962.72')
  })
  it('uses the same savings fields as the savings calculator', () => {
    expect(get('education-savings').fields.map((f) => f.id)).toEqual(['principal', 'monthlyContributions', 'rate', 'years'])
    expect(get('education-savings').fields.find((f) => f.id === 'principal')?.label).toBe('Initial deposit')
    expect(get('education-savings').fields.find((f) => f.id === 'monthlyContributions')?.label).toBe('Monthly saving')
  })
})

describe('education batch 3: exam-countdown', () => {
  const target = (daysAhead: number) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() + daysAhead)
    return { examDay: date.getDate(), examMonth: date.getMonth() + 1, examYear: date.getFullYear() }
  }
  it('counts 45 days to an exam 45 days away', () => {
    expect(calculate('exam-countdown', target(45)).headline).toBe('45 days to go')
  })
  it('counts 1 day to an exam tomorrow', () => {
    expect(calculate('exam-countdown', target(1)).headline).toBe('1 day to go')
  })
  it('says the exam is today when it is today', () => {
    expect(calculate('exam-countdown', target(0)).headline).toBe('0 days — the exam is today')
  })
  it('says the exam has passed for a date 5 days ago', () => {
    expect(calculate('exam-countdown', target(-5)).headline).toBe('The exam has already passed')
  })
  it('rejects 30 February as an invalid date', () => {
    expect(calculate('exam-countdown', { examDay: 30, examMonth: 2, examYear: 2026 }).headline).toBe('Invalid date')
  })
  it('rejects a day above 31 in validation', () => {
    const { errors } = validateFieldValues(get('exam-countdown'), { examDay: '32', examMonth: '12', examYear: '2026' })
    expect(errors.examDay).toBe('Must be no more than 31.')
  })
})

describe('education batch 3: assignment-deadline', () => {
  const target = (daysAhead: number) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() + daysAhead)
    return { deadlineDay: date.getDate(), deadlineMonth: date.getMonth() + 1, deadlineYear: date.getFullYear() }
  }
  it('needs 1.6 pages a day for 40 pages left over 25 days', () => {
    const result = calculate('assignment-deadline', { ...target(25), totalPages: 50, pagesCompleted: 10 })
    expect(result.headline).toBe('1.6 pages per day')
    expect(result.details.join(' ')).toContain('40 pages left over 25 days.')
  })
  it('needs 3 pages a day for 30 pages left over 10 days', () => {
    expect(calculate('assignment-deadline', { ...target(10), totalPages: 30, pagesCompleted: 0 }).headline).toBe('3 pages per day')
  })
  it('needs 0 pages a day when every page is written', () => {
    expect(calculate('assignment-deadline', { ...target(45), totalPages: 10, pagesCompleted: 10 }).headline).toBe('0 pages per day')
  })
  it('says the deadline is today when it is today', () => {
    expect(calculate('assignment-deadline', { ...target(0), totalPages: 50, pagesCompleted: 10 }).headline).toBe('Deadline today')
  })
  it('says the deadline has passed for a date 5 days ago', () => {
    expect(calculate('assignment-deadline', { ...target(-5), totalPages: 50, pagesCompleted: 10 }).headline).toBe('The deadline has already passed')
  })
  it('rejects more pages completed than the total', () => {
    expect(calculate('assignment-deadline', { ...target(25), totalPages: 10, pagesCompleted: 20 }).headline).toBe('Invalid result')
  })
  it('rejects 30 February as an invalid date', () => {
    expect(calculate('assignment-deadline', { deadlineDay: 30, deadlineMonth: 2, deadlineYear: 2026, totalPages: 10, pagesCompleted: 0 }).headline).toBe('Invalid date')
  })
})

describe('education batch 3: sample-size', () => {
  it('needs 370 people from 10,000 at 95% confidence and a 5% margin of error', () => {
    const result = calculate('sample-size', { population: 10000, confidence: 1.96, margin: 5 })
    expect(result.headline).toBe('370 people')
    expect(result.details.join(' ')).toContain('p = 0.5 (maximum variance)')
  })
  it('needs 257 people from 5,000 at 90% confidence and a 5% margin of error', () => {
    expect(calculate('sample-size', { population: 5000, confidence: 1.645, margin: 5 }).headline).toBe('257 people')
  })
  it('needs 649 people from 1,000 at 99% confidence and a 3% margin of error', () => {
    expect(calculate('sample-size', { population: 1000, confidence: 2.576, margin: 3 }).headline).toBe('649 people')
  })
  it('rejects a zero population or a zero margin of error', () => {
    expect(calculate('sample-size', { population: 0, confidence: 1.96, margin: 5 }).headline).toBe('Invalid result')
    expect(calculate('sample-size', { population: 10000, confidence: 1.96, margin: 0 }).headline).toBe('Invalid result')
  })
  it('offers the three confidence levels with their z-scores as values', () => {
    expect(get('sample-size').fields.find((f) => f.id === 'confidence')?.options?.map((o) => o.value)).toEqual([1.645, 1.96, 2.576])
  })
  it('accepts all three z-scores as select values and rejects a non-option value', () => {
    for (const z of ['1.645', '1.96', '2.576']) {
      const { errors } = validateFieldValues(get('sample-size'), { population: '10000', confidence: z, margin: '5' })
      expect(errors.confidence).toBeUndefined()
    }
    const { errors } = validateFieldValues(get('sample-size'), { population: '10000', confidence: '2.0', margin: '5' })
    expect(errors.confidence).toBe('Select a valid option.')
  })
})

describe('education batch 3: scientific-notation', () => {
  it('writes 1,500,000 as 1.5 × 10^6', () => {
    expect(calculate('scientific-notation', { value: 1500000, exponent: 0, mode: 0 }).headline).toBe('1.5 × 10^6')
  })
  it('writes 0.0045 as 4.5 × 10^-3', () => {
    expect(calculate('scientific-notation', { value: 0.0045, exponent: 0, mode: 0 }).headline).toBe('4.5 × 10^-3')
  })
  it('writes 25,000 as 2.5 × 10^4 and zero as 0 × 10^0', () => {
    expect(calculate('scientific-notation', { value: 25000, exponent: 0, mode: 0 }).headline).toBe('2.5 × 10^4')
    expect(calculate('scientific-notation', { value: 0, exponent: 0, mode: 0 }).headline).toBe('0 × 10^0')
  })
  it('keeps the sign for negative numbers', () => {
    expect(calculate('scientific-notation', { value: -1500000, exponent: 0, mode: 0 }).headline).toBe('-1.5 × 10^6')
  })
  it('converts 1.5 × 10^6 back to 1,500,000', () => {
    expect(calculate('scientific-notation', { value: 1.5, exponent: 6, mode: 1 }).headline).toBe('1,500,000')
  })
  it('converts 1.5 × 10^-3 to 0.0015', () => {
    expect(calculate('scientific-notation', { value: 1.5, exponent: -3, mode: 1 }).headline).toBe('0.0015')
  })
  it('rejects a non-whole-number exponent', () => {
    expect(calculate('scientific-notation', { value: 1.5, exponent: 2.5, mode: 1 }).headline).toBe('Invalid result')
  })
  it('offers both conversion directions', () => {
    expect(get('scientific-notation').fields.find((f) => f.id === 'mode')?.options?.map((o) => o.value)).toEqual([0, 1])
  })
})

describe('education batch 3: equation-solver', () => {
  it('solves 2x + 3 = 7 as x = 2', () => {
    const result = calculate('equation-solver', { a: 2, b: 3, c: 7 })
    expect(result.headline).toBe('x = 2')
    expect(result.details.join(' ')).toContain('2 × 2 + 3 = 7')
  })
  it('solves 3x + 4 = 10 as x = 2 and 4x = 10 as x = 2.5', () => {
    expect(calculate('equation-solver', { a: 3, b: 4, c: 10 }).headline).toBe('x = 2')
    expect(calculate('equation-solver', { a: 4, b: 0, c: 10 }).headline).toBe('x = 2.5')
  })
  it('gives x = 0 when c equals b', () => {
    expect(calculate('equation-solver', { a: 2, b: 4, c: 4 }).headline).toBe('x = 0')
  })
  it('returns Invalid result when a is zero', () => {
    expect(calculate('equation-solver', { a: 0, b: 3, c: 7 }).headline).toBe('Invalid result')
  })
})

describe('education batch 3: quadratic-equation', () => {
  it('solves x² − 5x + 6 = 0 as x = 2 or x = 3', () => {
    const result = calculate('quadratic-equation', { a: 1, b: -5, c: 6 })
    expect(result.headline).toBe('x = 2 or x = 3')
    expect(result.details.join(' ')).toContain('discriminant is 1')
  })
  it('solves 2x² − 4x − 6 = 0 as x = -1 or x = 3', () => {
    expect(calculate('quadratic-equation', { a: 2, b: -4, c: -6 }).headline).toBe('x = -1 or x = 3')
  })
  it('gives a repeated root x = -1 for x² + 2x + 1 = 0', () => {
    expect(calculate('quadratic-equation', { a: 1, b: 2, c: 1 }).headline).toBe('x = -1 (repeated root)')
  })
  it('reports No real roots when the discriminant is negative', () => {
    const result = calculate('quadratic-equation', { a: 1, b: 1, c: 1 })
    expect(result.headline).toBe('No real roots')
    expect(result.details.join(' ')).toContain('discriminant')
  })
  it('returns Invalid result when a is zero', () => {
    expect(calculate('quadratic-equation', { a: 0, b: 2, c: 1 }).headline).toBe('Invalid result')
  })
})

describe('education batch 3: algebra', () => {
  it('evaluates 2x^2 + 3x - 5 at x = 2 as 9', () => {
    const result = calculate('algebra', { expression: '2x^2 + 3x - 5', x: 2 } as unknown as Record<string, number>)
    expect(result.headline).toBe('9')
    expect(result.steps?.join(' ')).toContain('2(2)^2 + 3(2) - 5 = 9')
  })
  it('evaluates the superscript form 2x² + 3x − 5 at x = 2 as 9', () => {
    const result = calculate('algebra', { expression: '2x² + 3x − 5', x: 2 } as unknown as Record<string, number>)
    expect(result.headline).toBe('9')
    expect(result.steps?.join(' ')).toContain('2(2)² + 3(2) − 5 = 9')
  })
  it('evaluates sqrt(x) at x = 16 as 4', () => {
    expect(calculate('algebra', { expression: 'sqrt(x)', x: 16 } as unknown as Record<string, number>).headline).toBe('4')
  })
  it('evaluates exp(x) at x = 0 as 1 without touching the x inside exp', () => {
    expect(calculate('algebra', { expression: 'exp(x)', x: 0 } as unknown as Record<string, number>).headline).toBe('1')
  })
  it('evaluates 2(x + 1) at x = 3 as 8', () => {
    expect(calculate('algebra', { expression: '2(x+1)', x: 3 } as unknown as Record<string, number>).headline).toBe('8')
  })
  it('evaluates 2x^2 + 3x - 5 at x = 0 as -5', () => {
    expect(calculate('algebra', { expression: '2x^2 + 3x - 5', x: 0 } as unknown as Record<string, number>).headline).toBe('-5')
  })
  it('evaluates x on its own at x = 5 as 5', () => {
    expect(calculate('algebra', { expression: 'x', x: 5 } as unknown as Record<string, number>).headline).toBe('5')
  })
  it('returns Invalid expression for an incomplete expression', () => {
    expect(calculate('algebra', { expression: '2x +', x: 2 } as unknown as Record<string, number>).headline).toBe('Invalid expression')
  })
  it('rejects an expression with no x in the validate hook', () => {
    const validate = get('algebra').fields.find((f) => f.id === 'expression')?.validate
    expect(validate?.('2 + 2')).toContain('uses x')
    expect(validate?.('')).toContain('Enter an expression')
    expect(validate?.('2x +')).not.toBeNull()
    expect(validate?.('2x^2 + 3x - 5')).toBeNull()
  })
})

describe('education batch 3: geometry', () => {
  it('gives a circle of radius 5 an area of 78.54 cm²', () => {
    const result = calculate('geometry', { shape: 0, radius: 5, length: 0, width: 0, base: 0, height: 0, side: 0 })
    expect(result.headline).toBe('78.54 cm²')
    expect(result.details.join(' ')).toContain('Circumference = 2 × π × 5 = 31.42 cm')
  })
  it('gives a 4 × 5 rectangle an area of 20 cm²', () => {
    const result = calculate('geometry', { shape: 1, radius: 0, length: 4, width: 5, base: 0, height: 0, side: 0 })
    expect(result.headline).toBe('20 cm²')
    expect(result.details.join(' ')).toContain('Perimeter = 2 × (4 + 5) = 18 cm')
  })
  it('gives a triangle with base 6 and height 4 an area of 12 cm²', () => {
    expect(calculate('geometry', { shape: 2, radius: 0, length: 0, width: 0, base: 6, height: 4, side: 0 }).headline).toBe('12 cm²')
  })
  it('gives a square of side 4 an area of 16 cm²', () => {
    expect(calculate('geometry', { shape: 3, radius: 0, length: 0, width: 0, base: 0, height: 0, side: 4 }).headline).toBe('16 cm²')
  })
  it('gives a sphere of radius 3 a volume of 113.1 cm³', () => {
    const result = calculate('geometry', { shape: 4, radius: 3, length: 0, width: 0, base: 0, height: 0, side: 0 })
    expect(result.headline).toBe('113.1 cm³')
    expect(result.details.join(' ')).toContain('Surface area = 4 × π × 3² = 113.1 cm²')
  })
  it('gives a cylinder of radius 3 and height 5 a volume of 141.37 cm³', () => {
    expect(calculate('geometry', { shape: 5, radius: 3, length: 0, width: 0, base: 0, height: 5, side: 0 }).headline).toBe('141.37 cm³')
  })
  it('returns Invalid result when the chosen shape is missing a measurement', () => {
    expect(calculate('geometry', { shape: 0, radius: 0, length: 0, width: 0, base: 0, height: 0, side: 0 }).headline).toBe('Invalid result')
    expect(calculate('geometry', { shape: 5, radius: 3, length: 0, width: 0, base: 0, height: 0, side: 0 }).headline).toBe('Invalid result')
    expect(calculate('geometry', { shape: 1, radius: 0, length: 4, width: 0, base: 0, height: 0, side: 0 }).headline).toBe('Invalid result')
  })
  it('offers all six shapes', () => {
    expect(get('geometry').fields.find((f) => f.id === 'shape')?.options?.map((o) => o.value)).toEqual([0, 1, 2, 3, 4, 5])
  })
})

describe('education batch 3: probability', () => {
  it('gives a single event with p = 0.25 as 0.25 (25%)', () => {
    const result = calculate('probability', { mode: 0, p: 0.25, p2: 0, n: 0, r: 0 })
    expect(result.headline).toBe('0.25 (25%)')
    expect(result.details.join(' ')).toContain('does not happen is 0.75 (75%)')
  })
  it('gives 0 (0%) for p = 0 and 1 (100%) for p = 1', () => {
    expect(calculate('probability', { mode: 0, p: 0, p2: 0, n: 0, r: 0 }).headline).toBe('0 (0%)')
    expect(calculate('probability', { mode: 0, p: 1, p2: 0, n: 0, r: 0 }).headline).toBe('1 (100%)')
  })
  it('gives P(both) = 0.25 for two events at 0.5 each, with P(either) = 0.75', () => {
    const result = calculate('probability', { mode: 1, p: 0.5, p2: 0.5, n: 0, r: 0 })
    expect(result.headline).toBe('0.25 (25%)')
    expect(result.details.join(' ')).toContain('P(either) = 0.5 + 0.5 − 0.5 × 0.5 = 0.75 (75%)')
  })
  it('counts C(10, 3) as 120 combinations', () => {
    expect(calculate('probability', { mode: 2, p: 0, p2: 0, n: 10, r: 3 }).headline).toBe('120 combinations')
  })
  it('counts C(5, 2) as 10 combinations and P(5, 2) as 20 permutations', () => {
    expect(calculate('probability', { mode: 2, p: 0, p2: 0, n: 5, r: 2 }).headline).toBe('10 combinations')
    expect(calculate('probability', { mode: 3, p: 0, p2: 0, n: 5, r: 2 }).headline).toBe('20 permutations')
  })
  it('counts P(10, 3) as 720 permutations', () => {
    expect(calculate('probability', { mode: 3, p: 0, p2: 0, n: 10, r: 3 }).headline).toBe('720 permutations')
  })
  it('rejects r greater than n, n above 100, a non-integer n and a probability above 1', () => {
    expect(calculate('probability', { mode: 2, p: 0, p2: 0, n: 3, r: 5 }).headline).toBe('Invalid result')
    expect(calculate('probability', { mode: 2, p: 0, p2: 0, n: 101, r: 2 }).headline).toBe('Invalid result')
    expect(calculate('probability', { mode: 2, p: 0, p2: 0, n: 5.5, r: 2 }).headline).toBe('Invalid result')
    expect(calculate('probability', { mode: 0, p: 1.5, p2: 0, n: 0, r: 0 }).headline).toBe('Invalid result')
  })
  it('offers all four calculation modes', () => {
    expect(get('probability').fields.find((f) => f.id === 'mode')?.options?.map((o) => o.value)).toEqual([0, 1, 2, 3])
  })
})
