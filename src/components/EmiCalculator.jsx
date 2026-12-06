import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useCalculatorStore } from '../store/calculatorStore';
import { validateLoan } from '../schemas/loan';
import { calculateEmi } from '../lib/emi';
import { formatINR } from '../lib/format';
import { NumberField } from './NumberField';

function UnitSwitch({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Tenure unit" className="flex rounded-md border border-border bg-surface-muted p-0.5">
      {['years', 'months'].map((unit) => {
        const active = value === unit;
        return (
          <button
            key={unit}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(unit)}
            className={`rounded px-3 text-sm font-medium capitalize transition-colors ${
              active ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg'
            }`}
          >
            {unit}
          </button>
        );
      })}
    </div>
  );
}

/** The EMI calculator component: three inputs, validation, EMI and total interest. */
export function EmiCalculator() {
  const values = useCalculatorStore(
    useShallow((s) => ({ principal: s.principal, annualRate: s.annualRate, tenure: s.tenure, tenureUnit: s.tenureUnit })),
  );
  const setField = useCalculatorStore((s) => s.setField);
  const setTenureUnit = useCalculatorStore((s) => s.setTenureUnit);

  const { data: validInput, errors } = useMemo(() => validateLoan(values), [values]);
  // Calculated only from valid input; while any field is invalid there is no result.
  const result = useMemo(() => (validInput ? calculateEmi(validInput) : null), [validInput]);
  const isYears = values.tenureUnit === 'years';

  return (
    <div className="card grid overflow-hidden md:grid-cols-[1fr_340px]">
      {/* Inputs */}
      <section className="space-y-4 p-4 sm:space-y-5 sm:p-8" aria-labelledby="loan-details">
        <div>
          <h1 id="loan-details" className="text-base font-semibold text-fg sm:text-lg">
            Loan EMI calculator
          </h1>
          <p className="mt-1 hidden text-sm text-muted sm:block">Enter your loan details to see the monthly EMI.</p>
        </div>

        <NumberField
          label="Loan amount"
          prefix="₹"
          grouped
          value={values.principal}
          onChange={(v) => setField('principal', v)}
          error={errors.principal}
          hint="₹1,000 to ₹10 crore"
          inputMode="numeric"
        />
        <NumberField
          label="Interest rate"
          suffix="% p.a."
          value={values.annualRate}
          onChange={(v) => setField('annualRate', v)}
          error={errors.annualRate}
          hint="0% to 50% per year"
        />
        <NumberField
          label="Loan tenure"
          suffix={isYears ? 'yrs' : 'mos'}
          value={values.tenure}
          onChange={(v) => setField('tenure', v)}
          error={errors.tenure}
          hint={isYears ? 'Up to 30 years' : 'Up to 360 months'}
          inputMode="numeric"
          addon={<UnitSwitch value={values.tenureUnit} onChange={setTenureUnit} />}
        />
      </section>

      {/* Result */}
      <section
        className="flex flex-col justify-center border-t border-border bg-surface-muted p-4 sm:p-8 md:border-l md:border-t-0"
        aria-live="polite"
        aria-labelledby="result-title"
      >
        <h2 id="result-title" className="text-xs font-medium uppercase tracking-wider text-muted">
          Monthly EMI
        </h2>
        <p className="mt-1 text-3xl font-semibold sm:mt-2 sm:text-4xl tracking-tight tabular-nums text-fg">
          {result ? formatINR(result.emi) : '—'}
        </p>
        {result && (
          <p className="mt-0.5 text-xs text-muted sm:mt-1 sm:text-sm">
            for {result.months} {result.months === 1 ? 'month' : 'months'}
          </p>
        )}

        <div className="my-3 h-px bg-border sm:my-6" />

        {/* Mobile: one row (label left, value right). Larger screens: stacked like the EMI. */}
        <div className="flex items-baseline justify-between gap-3 sm:block">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted">Total interest</h2>
          <p className="text-lg font-semibold tracking-tight tabular-nums text-fg sm:mt-2 sm:text-2xl">
            {result ? formatINR(result.totalInterest) : '—'}
          </p>
        </div>

        {!result && <p className="mt-3 text-sm text-muted sm:mt-6">Fix the highlighted fields to see the result.</p>}
      </section>
    </div>
  );
}
