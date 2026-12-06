import { z } from 'zod';

// Validation rules for the calculator. The EMI is calculated only from input
// that passes these checks, so the maths never sees NaN, 0 months or negatives.

export const LIMITS = Object.freeze({
  principal: { min: 1_000, max: 100_000_000, step: 10_000 },
  annualRate: { min: 0, max: 50, step: 0.05 },
  months: { min: 1, max: 360 },
});

const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

const number = (label) =>
  z
    .union([z.number(), z.string()])
    .transform((v, ctx) => {
      if (v === '' || v === null) {
        ctx.addIssue({ code: 'custom', message: `${label} is required` });
        return z.NEVER;
      }
      const n = Number(v);
      if (!Number.isFinite(n)) {
        ctx.addIssue({ code: 'custom', message: `${label} must be a number` });
        return z.NEVER;
      }
      return n;
    })
    .pipe(z.number());

export const loanInputSchema = z
  .object({
    principal: number('Loan amount').pipe(
      z
        .number()
        .min(LIMITS.principal.min, `Minimum is ${inr(LIMITS.principal.min)}`)
        .max(LIMITS.principal.max, `Maximum is ${inr(LIMITS.principal.max)}`),
    ),
    annualRate: number('Interest rate').pipe(
      z
        .number()
        .min(LIMITS.annualRate.min, 'Rate cannot be negative')
        .max(LIMITS.annualRate.max, `Maximum is ${LIMITS.annualRate.max}%`)
        .refine((v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-9, 'Use at most 2 decimal places'),
    ),
    tenure: number('Tenure').pipe(z.number().int('Use a whole number').positive('Must be greater than 0')),
    tenureUnit: z.enum(['months', 'years']),
  })
  .superRefine((data, ctx) => {
    const months = data.tenureUnit === 'years' ? data.tenure * 12 : data.tenure;
    if (months > LIMITS.months.max) {
      ctx.addIssue({ code: 'custom', path: ['tenure'], message: 'Maximum is 30 years (360 months)' });
    }
  });

/** Returns { data } or { errors: { field: message } }. */
export function validateLoan(values) {
  const result = loanInputSchema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    errors[key] ??= issue.message;
  }
  return { data: null, errors };
}
