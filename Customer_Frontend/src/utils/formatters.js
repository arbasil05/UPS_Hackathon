/**
 * Safely format monetary values into standard localized currency string.
 * Prevents NaN by checking for null/undefined/invalid values.
 * Defaults to INR (₹) unless specified otherwise.
 */
export const formatCurrency = (val, currency = 'INR') => {
  if (val === null || val === undefined) return '—';
  
  const num = typeof val === 'string' ? parseFloat(val) : Number(val);
  if (isNaN(num)) return '—';

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  } catch (e) {
    return `₹${num.toFixed(2)}`;
  }
};

/**
 * Safely format ISO or timestamp dates to a localized date string.
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'N/A';
    return d.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return 'N/A';
  }
};
