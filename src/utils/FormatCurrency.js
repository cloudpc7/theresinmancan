const DOLLARS = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  trailingZeroDisplay: 'stripIfInteger',
});

const DOLLARS_AND_CENTS = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// 95 → "$95.00", for receipts
export const formatCurrencyWithCents = (amount) => DOLLARS_AND_CENTS.format(amount);

// 95 → "$95", 19.5 → "$19.50"
export const formatCurrency = (amount) => DOLLARS.format(amount);
