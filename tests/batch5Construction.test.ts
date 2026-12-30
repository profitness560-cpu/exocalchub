import { describe, expect, it } from 'vitest'
import { calculators, calculatorMap } from '../src/data/calculators'
import { categories, visibleCategories } from '../src/data/categories'
import { validateFieldValues } from '../src/lib/fieldValidation'

const NEW_IDS = [
  'concrete', 'cement', 'sand', 'gravel', 'mortar', 'brick', 'block',
  'roofing', 'roof-pitch', 'roof-area', 'flooring', 'tile', 'paint',
  'wall-area', 'plaster', 'drywall', 'ceiling', 'foundation', 'excavation',
  'earthwork', 'asphalt', 'paving', 'driveway', 'fence', 'staircase',
  'stair-stringer', 'lumber', 'board-foot', 'steel-weight', 'rebar',
  'pipe-volume', 'water-tank-capacity', 'electrical-wire-size',
  'voltage-drop', 'electrical-load',
] as const

const get = (id: string) => calculatorMap.get(id)!
const headline = (id: string, values: Record<string, number>) => get(id).calculate(values).headline

describe('batch 5 construction: registration and URLs', () => {
  it('registers all 35 roadmap construction calculators with unique paths', () => {
    expect(NEW_IDS).toHaveLength(35)
    for (const id of NEW_IDS) {
      expect(calculatorMap.has(id)).toBe(true)
      expect(get(id).path).toBe(`/calculators/${id}`)
      expect(get(id).category).toBe('construction')
    }
    expect(new Set(calculators.map((c) => c.path)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
  })

  it('counts 390 calculators (362 before batches 14-15 + 28 new), 35 in Construction', () => {
    expect(calculators).toHaveLength(390)
    expect(calculators.filter((c) => c.category === 'construction')).toHaveLength(35)
    expect(categories.some((c) => c.id === 'construction')).toBe(true)
    expect(visibleCategories(calculators).some((c) => c.id === 'construction')).toBe(true)
  })

  it('electrical tools carry the estimate-only / local code warning', () => {
    for (const id of ['electrical-wire-size', 'voltage-drop', 'electrical-load']) {
      const text = get(id).explanation + get(id).calculate(
        Object.fromEntries(get(id).fields.map((f) => [f.id, Number(f.defaultValue ?? 10)])),
      ).details.join(' ')
      expect(text).toMatch(/estimate only/i)
      expect(text).toMatch(/local electrical code/i)
      expect(text).toMatch(/qualified electrician/i)
    }
  })

  it('cement/sand/gravel distinguish nominal ratios from engineered mix designs', () => {
    for (const id of ['cement', 'sand', 'gravel']) {
      const calc = get(id)
      const mixField = calc.fields.find((f) => f.id === 'mix')!
      expect(mixField.label).toMatch(/nominal mix ratio/i)
      for (const option of mixField.options!) expect(option.label).toMatch(/nominal/i)
      const text = [calc.description, calc.formula, calc.explanation,
        ...calc.faq.flat(), ...calc.calculate({ volume: 1, mix: 20 }).details].join(' ')
      expect(text).toMatch(/nominal mix ratio/i)
      expect(text).toMatch(/not (an )?engineered (concrete )?mix design/i)
      expect(text).toMatch(/does not guarantee/i)
      expect(text).toMatch(/material quality/i)
      expect(text).toMatch(/water–cement ratio/i)
      expect(text).toMatch(/batching/i)
      expect(text).toMatch(/compaction/i)
      expect(text).toMatch(/curing/i)
      expect(text).toMatch(/testing/i)
      expect(text).toMatch(/structural concrete requires/i)
      expect(text).toMatch(/professional mix design/i)
      expect(text).toMatch(/applicable standards/i)
      // No wording implying the ratio itself delivers a strength.
      expect(text).not.toMatch(/mix gets weaker/i)
    }
    // Concrete calculator is volume-only and says so.
    const concrete = get('concrete')
    expect(concrete.explanation).toMatch(/volume only/i)
    expect(concrete.explanation).toMatch(/does not .*specify a strength/i)
    expect(concrete.explanation).toMatch(/professional mix design/i)
  })

  it('select fields validate by membership (mix, shape, voltage)', () => {
    const cement = get('cement')
    expect(validateFieldValues(cement, { volume: '1', mix: '20' }).errors).toEqual({})
    expect(validateFieldValues(cement, { volume: '1', mix: '99' }).errors).not.toEqual({})
    const tank = get('water-tank-capacity')
    // Cylindrical: width not required. Rectangular: width required.
    expect(validateFieldValues(tank, { shape: '0', length: '2', width: '', height: '1.5' }).errors).toEqual({})
    expect(validateFieldValues(tank, { shape: '1', length: '2', width: '', height: '1.5' }).errors).not.toEqual({})
  })
})

describe('batch 5 construction: calculations (hand-verified)', () => {
  it('concrete: 4×3×0.1 m + 10% waste = 1.32 m³', () => {
    expect(headline('concrete', { length: 4, width: 3, thickness: 0.1, waste: 10 })).toBe('1.32 m³ of concrete')
  })
  it('cement: 1 m³ M20 needs 9 bags', () => {
    expect(headline('cement', { volume: 1, mix: 20 })).toBe('9 bags of cement (50 kg)')
  })
  it('sand: 1 m³ M20 needs 0.42 m³', () => {
    expect(headline('sand', { volume: 1, mix: 20 })).toBe('0.42 m³ of sand')
  })
  it('gravel: 1 m³ M20 needs 0.84 m³', () => {
    expect(headline('gravel', { volume: 1, mix: 20 })).toBe('0.84 m³ of gravel')
  })
  // Mortar hand checks (wall volume minus unit volume, via the repeating
  // unit-plus-joint module):
  // Blocks 40×20 cm, 10 mm joints: module 0.41×0.21 = 0.0861 m², unit face
  // 0.08 m², mortar fraction 1 − 0.08/0.0861 = 7.0848%. Wall 10 m² × 0.15 m
  // thick: wet mortar 10×0.15×0.070848 = 0.10627 m³; +10% waste = 0.11690
  // → 0.117 m³. Dry = 0.11690×1.33 = 0.15548 m³; 1:4 cement = 0.15548/5×
  // 1,440 = 44.8 → 45 kg (1 bag); sand = 0.15548×4/5 = 0.12438 → 0.124 m³.
  it('mortar: 10 m² of 40×20 cm blockwork, 15 cm wall, 10 mm joints, 1:4, +10% = 0.117 m³', () => {
    const r = get('mortar').calculate({ area: 10, unitLength: 40, unitHeight: 20, wallThickness: 15, thickness: 10, mix: 4, waste: 10 })
    expect(r.headline).toBe('0.117 m³ of mortar')
    expect(r.details.join(' ')).toContain('45 kg')
    expect(r.details.join(' ')).toContain('1 × 50 kg bags')
    expect(r.details.join(' ')).toContain('0.124 m³')
  })
  // Bricks 21.5×6.5 cm, 10 mm joints: module 0.225×0.075 = 0.016875 m², unit
  // face 0.013975 m², mortar fraction 17.185%. Wall 10 m² × 0.1025 m: wet
  // 10×0.1025×0.17185 = 0.17615 m³; +10% = 0.19376 → 0.194 m³. Dry
  // 0.25770 m³; 1:4 cement 0.25770/5×1,440 = 74.2 → 74 kg (2 bags);
  // sand 0.25770×4/5 = 0.20616 → 0.206 m³. Smaller units = more joints =
  // a much larger mortar fraction than blockwork, as expected.
  it('mortar: 10 m² of 21.5×6.5 cm brickwork, 10.25 cm wall, 10 mm joints, 1:4, +10% = 0.194 m³', () => {
    const r = get('mortar').calculate({ area: 10, unitLength: 21.5, unitHeight: 6.5, wallThickness: 10.25, thickness: 10, mix: 4, waste: 10 })
    expect(r.headline).toBe('0.194 m³ of mortar')
    expect(r.details.join(' ')).toContain('74 kg')
    expect(r.details.join(' ')).toContain('2 × 50 kg bags')
    expect(r.details.join(' ')).toContain('0.206 m³')
  })
  // Mix ratio and waste: same blockwork, 1:3, no waste. Wet 0.10627 → 0.106
  // m³. Dry 0.14134 m³; cement 0.14134/4×1,440 = 50.9 → 51 kg (2 bags);
  // sand 0.14134×3/4 = 0.10601 → 0.106 m³.
  it('mortar: richer 1:3 mix with no waste splits cement and sand by ratio', () => {
    const r = get('mortar').calculate({ area: 10, unitLength: 40, unitHeight: 20, wallThickness: 15, thickness: 10, mix: 3, waste: 0 })
    expect(r.headline).toBe('0.106 m³ of mortar')
    expect(r.details.join(' ')).toContain('51 kg')
    expect(r.details.join(' ')).toContain('2 × 50 kg bags')
    expect(r.details.join(' ')).toContain('0.106 m³ (170 kg')
  })
  it('mortar: invalid inputs are refused, not calculated as zero', () => {
    const base = { area: 10, unitLength: 40, unitHeight: 20, wallThickness: 15, thickness: 10, mix: 4, waste: 10 }
    for (const values of [
      { ...base, area: 0 }, { ...base, unitLength: 0 }, { ...base, unitHeight: -20 },
      { ...base, wallThickness: 0 }, { ...base, thickness: 0 }, { ...base, waste: -5 },
      { ...base, mix: 7 }, { ...base, area: Number.NaN },
    ]) expect(get('mortar').calculate(values).headline).toBe('Invalid result')
    // Form validation: every new field is required and bounded; mix is a select.
    const mortar = get('mortar')
    const ok = { area: '10', unitLength: '40', unitHeight: '20', wallThickness: '15', thickness: '10', mix: '4', waste: '10' }
    expect(validateFieldValues(mortar, ok).errors).toEqual({})
    expect(validateFieldValues(mortar, { ...ok, unitLength: '' }).errors.unitLength).toBeTruthy()
    expect(validateFieldValues(mortar, { ...ok, wallThickness: '' }).errors.wallThickness).toBeTruthy()
    expect(validateFieldValues(mortar, { ...ok, mix: '7' }).errors.mix).toBeTruthy()
  })
  it('brick: 5×2.5 m wall, 21.5×6.5 cm bricks, 10 mm joint, 10% waste = 815', () => {
    expect(headline('brick', { length: 5, height: 2.5, brickLength: 21.5, brickHeight: 6.5, joint: 10, waste: 10 })).toBe('815 bricks')
  })
  it('block: 10×2.5 m wall, 40×20 cm blocks, 10 mm joint, 5% waste = 305', () => {
    expect(headline('block', { length: 10, height: 2.5, blockLength: 40, blockHeight: 20, joint: 10, waste: 5 })).toBe('305 blocks')
  })
  it('roofing: 120 m² at 3.1 m²/bundle + 10% = 43 packs', () => {
    expect(headline('roofing', { area: 120, coverage: 3.1, waste: 10 })).toBe('43 packs')
  })
  it('roof pitch: 1.5 m rise over 6 m run = 3 : 12 (14.04°)', () => {
    expect(headline('roof-pitch', { rise: 1.5, run: 6 })).toBe('3 : 12 pitch (14.04°)')
  })
  it('roof area: 10×8 m at 30° = 92.38 m²', () => {
    expect(headline('roof-area', { length: 10, width: 8, pitch: 30 })).toBe('92.38 m² of roof')
  })
  it('flooring: 5×4 m room, 2.2 m² packs, 10% waste = 10 packs', () => {
    expect(headline('flooring', { length: 5, width: 4, coverage: 2.2, waste: 10 })).toBe('10 packs (20 m² room)')
  })
  it('tile: 3×2 m, 30×30 cm tiles, 10% waste = 74', () => {
    expect(headline('tile', { length: 3, width: 2, tileLength: 30, tileWidth: 30, waste: 10 })).toBe('74 tiles')
  })
  it('paint: 50 m², 2 coats, 10 m²/L = 10 litres', () => {
    expect(headline('paint', { area: 50, coats: 2, coverage: 10 })).toBe('10 litres of paint')
  })
  it('wall area: 6×2.7 m minus 3 m² openings = 13.2 m²', () => {
    expect(headline('wall-area', { length: 6, height: 2.7, openings: 3 })).toBe('13.2 m² net wall area')
    expect(headline('wall-area', { length: 2, height: 2, openings: 10 })).toBe('Invalid result')
  })
  it('plaster: 50 m² at 12 mm + 10% = 0.66 m³', () => {
    expect(headline('plaster', { area: 50, thickness: 12, waste: 10 })).toBe('0.66 m³ of plaster')
  })
  it('drywall: 40 m², 2.4×1.2 m sheets, 10% waste = 16 sheets', () => {
    expect(headline('drywall', { area: 40, sheetLength: 2.4, sheetWidth: 1.2, waste: 10 })).toBe('16 sheets')
  })
  it('ceiling: 5×4 m, 60×60 cm tiles, 5% waste = 59', () => {
    expect(headline('ceiling', { length: 5, width: 4, tileLength: 60, tileWidth: 60, waste: 5 })).toBe('59 ceiling tiles')
  })
  it('foundation: 20×0.6×0.3 m + 10% = 3.96 m³', () => {
    expect(headline('foundation', { length: 20, width: 0.6, depth: 0.3, waste: 10 })).toBe('3.96 m³ of foundation concrete')
  })
  it('excavation: 10×5×2 m = 100 m³, 125 m³ loose at 25% swell', () => {
    const r = get('excavation').calculate({ length: 10, width: 5, depth: 2, swell: 25 })
    expect(r.headline).toBe('100 m³ to excavate')
    expect(r.details.join(' ')).toContain('125 m³')
  })
  it('earthwork: 50×10 m, cut 0.5, fill 0.3 = 100 m³ net cut', () => {
    expect(headline('earthwork', { length: 50, width: 10, cut: 0.5, fill: 0.3 }))
      .toBe('100 m³ net cut (surplus to remove)')
    expect(headline('earthwork', { length: 10, width: 10, cut: 0, fill: 0 })).toBe('Invalid result')
  })
  it('asphalt: 100×5 m at 5 cm + 5% = 63 tonnes', () => {
    expect(headline('asphalt', { length: 100, width: 5, thickness: 5, waste: 5 })).toBe('63 tonnes of asphalt')
  })
  it('paving: 10×3 m, 20×10 cm pavers, 5% waste = 1,575', () => {
    expect(headline('paving', { length: 10, width: 3, paverLength: 20, paverWidth: 10, waste: 5 })).toBe('1,575 pavers')
  })
  it('driveway: 6×3 m at 10 cm + 10% = 1.98 m³, cost 297 at 150/m³', () => {
    const r = get('driveway').calculate({ length: 6, width: 3, thickness: 10, price: 150 })
    expect(r.headline).toBe('1.98 m³ of concrete')
    expect(r.details.join(' ')).toContain('297')
  })
  it('fence: 30 m at 2.5 m spacing = 13 posts, 12 panels', () => {
    expect(headline('fence', { length: 30, spacing: 2.5, panel: 2.5 })).toBe('13 posts and 12 panels')
  })
  it('staircase: 280 cm rise, 17 cm target riser, 25 cm tread = 17 risers, 16 treads', () => {
    const r = get('staircase').calculate({ rise: 280, riser: 17, tread: 25 })
    expect(r.headline).toBe('17 risers, 16 treads')
    expect(r.details.join(' ')).toContain('16.47 cm')
    expect(r.details.join(' ')).toContain('400 cm')
  })
  it('stair stringer: 2.8 m rise, 4 m run = 4.88 m at 35°', () => {
    const r = get('stair-stringer').calculate({ rise: 2.8, run: 4 })
    expect(r.headline).toBe('4.88 m stringer length')
    expect(r.details.join(' ')).toContain('34.99°')
  })
  it('lumber: 10 × 3 m × 100 × 50 mm = 0.15 m³', () => {
    expect(headline('lumber', { pieces: 10, length: 3, width: 100, thickness: 50 })).toBe('0.15 m³ of lumber')
  })
  it('board foot: 2×6 in × 8 ft × 10 boards = 80 bf', () => {
    expect(headline('board-foot', { thickness: 2, width: 6, length: 8, quantity: 10 })).toBe('80 board feet')
  })
  it('steel weight: 12 mm × 6 m × 10 bars = 53.33 kg', () => {
    expect(headline('steel-weight', { diameter: 12, length: 6, quantity: 10 })).toBe('53.33 kg of steel')
  })
  it('rebar: 6×4 m slab, 20 cm spacing, 10 mm bars = 154.32 kg', () => {
    expect(headline('rebar', { length: 6, width: 4, spacing: 20, diameter: 10 })).toBe('154.32 kg of rebar')
  })
  it('pipe volume: 100 mm bore × 10 m = 78.54 litres', () => {
    expect(headline('pipe-volume', { diameter: 100, length: 10 })).toBe('78.54 litres')
  })
  it('water tank: cylinder 2 m diameter × 1.5 m = 4,712 litres; rectangular 2×1×1 m = 2,000', () => {
    expect(headline('water-tank-capacity', { shape: 0, length: 2, width: 0, height: 1.5 })).toBe('4,712 litres')
    expect(headline('water-tank-capacity', { shape: 1, length: 2, width: 1, height: 1 })).toBe('2,000 litres')
  })
  it('electrical wire size: 20 A, 30 m, 230 V, 3% drop = 4 mm²', () => {
    expect(headline('electrical-wire-size', { current: 20, length: 30, voltage: 230, drop: 3 }))
      .toBe('4 mm² copper cable (minimum for voltage drop)')
  })
  it('voltage drop: 20 A, 30 m, 4 mm², 230 V = 5.25 V (2.28%)', () => {
    expect(headline('voltage-drop', { current: 20, length: 30, area: 4, voltage: 230 })).toBe('5.25 V drop (2.28%)')
  })
  it('electrical load: 3 × 1,000 W at 230 V, 5 h/day = 3,000 W (13.04 A), 15 kWh/day', () => {
    const r = get('electrical-load').calculate({ watts: 1000, quantity: 3, voltage: 230, hours: 5 })
    expect(r.headline).toBe('3,000 W total (13.04 A)')
    expect(r.details.join(' ')).toContain('15 kWh per day')
  })
})
