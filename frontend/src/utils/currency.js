export function formatCurrency(amount, currency = 'INR') {
  const value = Number(amount) || 0

  try {
    const formatter = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    })
    return formatter.format(value)
  } catch {
    return '₹' + value.toFixed(2)
  }
}
