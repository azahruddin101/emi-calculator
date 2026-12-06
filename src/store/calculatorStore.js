import { create } from 'zustand';

// Inputs are kept as strings so the user can type freely ("", "8.", ...);
// zod turns them into numbers when they are valid.
export const useCalculatorStore = create((set) => ({
  principal: '1000000',
  annualRate: '8.5',
  tenure: '20',
  tenureUnit: 'years',

  setField: (field, value) => set({ [field]: String(value) }),

  setTenureUnit: (unit) =>
    set((s) => {
      const n = Number(s.tenure);
      if (!Number.isFinite(n) || n <= 0 || s.tenureUnit === unit) return { tenureUnit: unit };
      // Convert the value so the loan length stays the same (20 years -> 240 months).
      const tenure = unit === 'years' ? Math.max(1, Math.round(n / 12)) : n * 12;
      return { tenureUnit: unit, tenure: String(tenure) };
    }),
}));
