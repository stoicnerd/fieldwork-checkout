'use server'

import type { Discount } from '@/lib/checkout'

const DISCOUNT_CODES: Record<string, Discount> = {
  WELCOME10: { code: 'WELCOME10', label: '10% off your order', type: 'percent', value: 10 },
  SAVE25: {
    code: 'SAVE25',
    label: '$25 off orders over $200',
    type: 'fixed',
    value: 25,
    minSubtotal: 200,
  },
  FREESHIP: {
    code: 'FREESHIP',
    label: 'Free shipping on orders of $50 or more',
    type: 'shipping',
    value: 0,
    minSubtotal: 50,
  },
}

export type ApplyDiscountResult =
  | { ok: true; discount: Discount }
  | { ok: false; error: string }

export async function applyDiscount(rawCode: string): Promise<ApplyDiscountResult> {
  const code = rawCode.trim().toUpperCase().slice(0, 32)
  if (!code) return { ok: false, error: 'Enter a discount code.' }

  const discount = DISCOUNT_CODES[code]
  if (!discount) return { ok: false, error: 'That code isn’t valid.' }

  return { ok: true, discount }
}
