import type { Calculator } from '../data/calculators'

// Field validation, shared by the form and by shared-link restoration.
// Same rules in both paths: required, numeric (finite), within min/max.
// Select fields carry numeric option values, so Number() covers them too.
// A select value must additionally be one of the field's actual permitted
// option values: a merely numeric, in-range value is not enough. Without
// this, a shared link like ?unit=0.5 (in range 0–1, but not an option)
// would be accepted and silently treated as the truthy option, and a
// field with non-contiguous options would accept values between them.
// Numeric bounds (min/max) do NOT apply to selects: the permitted values
// are the options themselves, and option values are data, not indexes —
// a bound derived from the option count (e.g. max = options.length − 1)
// would reject valid options whose values exceed it (Monthly compounding
// = 12, a 70% exercise intensity, 6 sleep cycles).
// The 'expression' field (Scientific, dedicated page) passes its raw text
// through to the safe parser; it is never executed. Other free-text fields
// (type 'text', e.g. the Average number list) also pass their raw text
// through, after their own validate hook has approved it.
// A field with requiredWhen is required only while its controlling field
// holds one of the given value(s) — a single value or a list (Speed
// Distance Time's distance is required in Speed and Time modes, but not
// when solving for Distance). While the condition does not hold, the
// field is ignored entirely: it validates as 0 whatever was typed, so an
// irrelevant or solved-for field can never block the calculation or leak
// into the result (Body Fat hip for men, Ratio's known value in simplify
// mode). A numeric field's validate hook, when present, runs after the
// finite/min/max checks and can reject values those cannot express, such
// as zero where a value above zero is required. It also receives every
// field's raw value, so cross-field rules (Safety Stock maximum >=
// average) are enforced here as field errors, before any calculation.
export function validateFieldValues(
  calculator: Calculator,
  values: Record<string, string>,
): { numeric: Record<string, number>; errors: Record<string, string> } {
  const nextErrors: Record<string, string> = {}
  const numeric: Record<string, number> = {}
  for (const field of calculator.fields) {
    const raw = values[field.id]?.trim() ?? ''
    if (field.requiredWhen) {
      const controlling = Number(values[field.requiredWhen.field])
      const requiredValues = Array.isArray(field.requiredWhen.value)
        ? field.requiredWhen.value
        : [field.requiredWhen.value]
      if (!requiredValues.includes(controlling)) {
        numeric[field.id] = 0
        continue
      }
    }
    if (!raw) {
      nextErrors[field.id] = `Enter ${field.label.toLowerCase()}.`
      continue
    }
    if (field.id === 'expression' || field.type === 'text') {
      if (field.validate) {
        const message = field.validate(raw, values)
        if (message) {
          nextErrors[field.id] = message
          continue
        }
      }
      numeric[field.id] = raw as unknown as number
      continue
    }
    const value = Number(raw)
    if (!Number.isFinite(value)) nextErrors[field.id] = 'Enter a valid number.'
    else if (field.type === 'select') {
      // A select's valid values are exactly its options: membership is the
      // whole check. Numeric bounds (min/max) do not apply here — the option
      // values are the data, not indexes into it.
      if (!field.options?.some((option) => option.value === value)) nextErrors[field.id] = 'Select a valid option.'
      else numeric[field.id] = value
    } else if (field.min !== undefined && value < field.min)
      nextErrors[field.id] = `Must be at least ${field.min}.`
    else if (field.max !== undefined && value > field.max)
      nextErrors[field.id] = `Must be no more than ${field.max}.`
    else if (field.validate && field.validate(raw, values))
      nextErrors[field.id] = field.validate(raw, values) as string
    else numeric[field.id] = value
  }
  return { numeric, errors: nextErrors }
}
