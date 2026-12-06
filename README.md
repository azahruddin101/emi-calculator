# Loan EMI Calculator

A small React component that calculates the **monthly EMI** and **total interest** of a loan from the amount, interest rate and tenure, with input validation. It also has a light and dark theme.

**Stack:** React 19 (Vite), Zustand, Zod, Tailwind CSS v4, React Icons.

## Run locally

Requires Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist
```

## Formula

```
r   = annualRate / 12 / 100           monthly rate
n   = tenure in months
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
EMI = P / n                           when the rate is 0%

totalInterest = EMI × n − P
```

Example: ₹10,00,000 at 10% for 20 years gives an EMI of ₹9,650.22 and total interest of ₹13,16,051.95.

The maths is a pure function in `src/lib/emi.js`. It rounds to 2 decimals only at the end.

## Validation

All rules are in one Zod schema, `src/schemas/loan.js`:

| Field | Rule |
|---|---|
| Loan amount | required, ₹1,000 – ₹10,00,00,000 |
| Interest rate | required, 0 – 50 % per year, at most 2 decimal places |
| Tenure | required, a whole number > 0, in years or months, at most 30 years (360 months) |

Inputs are checked as you type, and each error shows under its field. The EMI is calculated only from valid input, so the maths never sees `NaN`, 0 months or negative values. While any field is invalid, the result shows `—`.

## Structure

```
src
├── components/EmiCalculator.jsx   the calculator component
├── components/NumberField.jsx     labelled input: prefix/suffix, hint or error, Indian digit grouping
├── lib/emi.js                     EMI formula (pure function)
├── lib/format.js                  ₹ formatting in Indian style (₹10,00,000.00)
├── schemas/loan.js                Zod validation rules
├── store/calculatorStore.js       Zustand: input values
└── store/themeStore.js            Zustand: light/dark theme, remembered in localStorage
```

## Notes

- The amount shows Indian digit grouping (10,00,000) as you type, and the caret stays in place when commas move.
- Inputs are kept as strings in the store, so typing `8.` or clearing a field works. Zod turns them into numbers.
- The result is not stored. It is worked out from the inputs with `useMemo`, so it never gets out of sync with them.
- Switching tenure between years and months converts the value (20 years becomes 240 months).
- The theme follows the OS setting on the first visit. A small script in `index.html` sets it before the first paint, so there is no white flash.
