import { describe, expect, it } from 'vitest'
import type { CartItem, Discount } from './checkout'
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, calculateTotals } from './checkout'

const WELCOME10: Discount = { code: 'WELCOME10', label: '10% off your order', type: 'percent', value: 10 }
const FREESHIP: Discount = {
  code: 'FREESHIP',
  label: 'Free shipping on orders of $50 or more',
  type: 'shipping',
  value: 0,
  minSubtotal: 50,
}

// The reported order: one Canvas Overshirt and one Organic Crew Tee, $166 merchandise subtotal.
const reproCart: CartItem[] = [
  {
    id: 'overshirt',
    name: 'Canvas Overshirt',
    variant: 'Olive / M',
    price: 128,
    quantity: 1,
    image: '/products/overshirt.png',
  },
  {
    id: 'tee',
    name: 'Organic Crew Tee',
    variant: 'Bone / M',
    price: 38,
    quantity: 1,
    image: '/products/tee.png',
  },
]

function cartWith(price: number, quantity = 1): CartItem[] {
  return [
    {
      id: 'test-item',
      name: 'Test item',
      variant: 'Test / M',
      price,
      quantity,
      image: '/products/tee.png',
    },
  ]
}

describe('calculateTotals', () => {
  describe('shipping eligibility', () => {
    it('qualifies for free shipping on the reported order without a discount', () => {
      const totals = calculateTotals(reproCart, null)

      expect(totals.subtotal).toBe(166)
      expect(totals.shipping).toBe(0)
      expect(totals.total).toBeCloseTo(179.28, 2) // 166 + 13.28 tax
    })

    it('charges shipping when a percent discount drops the subtotal below the threshold', () => {
      // WELCOME10 on the reported order: $166 - 10% = $149.40 after the discount.
      const totals = calculateTotals(reproCart, WELCOME10)

      expect(totals.discountAmount).toBeCloseTo(16.6, 2)
      expect(totals.shipping).toBe(SHIPPING_FLAT)
      expect(totals.tax).toBeCloseTo(11.95, 2)
      expect(totals.total).toBeCloseTo(169.35, 2) // 149.40 + 8 shipping + 11.95 tax
    })

    it('recalculates shipping as the code is applied, removed, and reapplied', () => {
      // Applied: $149.40 after the discount, below the threshold.
      expect(calculateTotals(reproCart, WELCOME10).shipping).toBe(SHIPPING_FLAT)
      // Removed: back to the $166 subtotal, above the threshold.
      expect(calculateTotals(reproCart, null).shipping).toBe(0)
      // Reapplied: below the threshold again.
      expect(calculateTotals(reproCart, WELCOME10).shipping).toBe(SHIPPING_FLAT)
    })

    it('still qualifies when a discount leaves the subtotal at or above the threshold', () => {
      // $200 - 10% = $180.
      expect(calculateTotals(cartWith(200), WELCOME10).shipping).toBe(0)
    })

    it('does not charge shipping for an empty cart', () => {
      const totals = calculateTotals([], null)

      expect(totals.shipping).toBe(0)
      expect(totals.total).toBe(0)
    })

    it('ignores a discount that does not meet its minimum subtotal', () => {
      const save25: Discount = {
        code: 'SAVE25',
        label: '$25 off orders over $200',
        type: 'fixed',
        value: 25,
        minSubtotal: 200,
      }
      const totals = calculateTotals(cartWith(120), save25)

      expect(totals.discountApplies).toBe(false)
      expect(totals.discountAmount).toBe(0)
      expect(totals.shipping).toBe(SHIPPING_FLAT)
    })
  })

  describe('free shipping threshold', () => {
    it('is measured on the merchandise subtotal after discounts', () => {
      const save16: Discount = { code: 'SAVE16', label: '$16 off', type: 'fixed', value: 16 }
      const save16_01: Discount = { code: 'SAVE1601', label: '$16.01 off', type: 'fixed', value: 16.01 }

      // $166 - $16 = $150: free shipping.
      expect(calculateTotals(cartWith(166), save16).shipping).toBe(0)
      // $166 - $16.01 = $149.99: charged.
      expect(calculateTotals(cartWith(166), save16_01).shipping).toBe(SHIPPING_FLAT)
    })

    it('applies without a discount at and above $150', () => {
      expect(calculateTotals(cartWith(FREE_SHIPPING_THRESHOLD), null).shipping).toBe(0)
      expect(calculateTotals(cartWith(FREE_SHIPPING_THRESHOLD - 1), null).shipping).toBe(SHIPPING_FLAT)
    })
  })

  describe('FREESHIP minimum spend', () => {
    it('gives free shipping at the $50 minimum and just above it', () => {
      expect(calculateTotals(cartWith(50), FREESHIP).shipping).toBe(0)
      expect(calculateTotals(cartWith(51), FREESHIP).shipping).toBe(0)
    })

    it('falls back to the standard rate below the $50 minimum', () => {
      // The code does not apply, and $49.99 is also below the $150 automatic threshold.
      const totals = calculateTotals(cartWith(49.99), FREESHIP)

      expect(totals.discountApplies).toBe(false)
      expect(totals.discountAmount).toBe(0)
      expect(totals.shipping).toBe(SHIPPING_FLAT)
      expect(totals.total).toBeCloseTo(61.99, 2) // 49.99 + 8 shipping + 4.00 tax
    })

    it('overrides the $150 automatic threshold once the minimum is met', () => {
      // $120 merchandise subtotal: above the FREESHIP minimum, below the automatic threshold.
      expect(calculateTotals(cartWith(120), FREESHIP).shipping).toBe(0)
    })
  })
})
