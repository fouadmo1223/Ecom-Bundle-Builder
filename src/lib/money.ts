import type { Product } from '../types'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatMoney = (cents: number) => usd.format(cents / 100)

export function formatPrice(cents: number, billing?: Product['billing']) {
  if (cents === 0) return 'FREE'
  return billing === 'monthly' ? `${formatMoney(cents)}/mo` : formatMoney(cents)
}
