/**
 * Format a number as Vietnamese Dong currency.
 * @param {number} value - The number to format.
 * @returns {string} Formatted currency string (e.g., "150.000 ₫")
 */
const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

export default formatCurrency;
