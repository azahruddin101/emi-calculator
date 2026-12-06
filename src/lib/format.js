const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1000000 -> "₹10,00,000.00" (Indian digit grouping) */
export const formatINR = (n) => inr.format(n ?? 0);
