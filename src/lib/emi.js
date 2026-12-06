/**
 * Loan EMI maths.
 *
 *   r   = annualRate / 12 / 100          (monthly rate)
 *   n   = tenure in months
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   EMI = P / n                          (when r = 0)
 *
 *   totalInterest = EMI * n - P
 *
 * Rounded to 2 decimals only at the end, so no rounding error builds up.
 */

const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export function toMonths(tenure, tenureUnit) {
  return tenureUnit === 'years' ? tenure * 12 : tenure;
}

/** Expects input that already passed validation. */
export function calculateEmi({ principal, annualRate, tenure, tenureUnit }) {
  const n = toMonths(tenure, tenureUnit);
  const r = annualRate / 12 / 100;

  const emi = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  const totalPayment = emi * n;

  return {
    months: n,
    emi: round2(emi),
    totalInterest: round2(totalPayment - principal),
    totalPayment: round2(totalPayment),
  };
}
