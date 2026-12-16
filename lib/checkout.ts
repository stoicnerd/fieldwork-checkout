export type CartItem = {
  id: string
  name: string
  variant: string
  price: number
  quantity: number
  image: string
}

export type Discount = {
  code: string
  label: string
  type: 'percent' | 'fixed' | 'shipping'
  value: number
  minSubtotal?: number
}

export const MAX_QUANTITY = 10
export const SHIPPING_FLAT = 8
export const FREE_SHIPPING_THRESHOLD = 150
export const TAX_RATE = 0.08

export const initialCart: CartItem[] = [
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
    quantity: 2,
    image: '/products/tee.png',
  },
  {
    id: 'trousers',
    name: 'Pleated Wool Trouser',
    variant: 'Charcoal / 32',
    price: 165,
    quantity: 1,
    image: '/products/trousers.png',
  },
]

export function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function calculateTotals(items: CartItem[], discount: Discount | null) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discountApplies = discount !== null && subtotal >= (discount.minSubtotal ?? 0)

  let discountAmount = 0
  if (discountApplies && discount.type === 'percent') {
    discountAmount = subtotal * (discount.value / 100)
  } else if (discountApplies && discount.type === 'fixed') {
    discountAmount = Math.min(discount.value, subtotal)
  }

  const discountedSubtotal = subtotal - discountAmount
  const freeShipping =
    discountedSubtotal === 0 ||
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD ||
    (discountApplies && discount.type === 'shipping')
  const shipping = freeShipping ? 0 : SHIPPING_FLAT
  const tax = Math.round(discountedSubtotal * TAX_RATE * 100) / 100
  const total = discountedSubtotal + shipping + tax

  return { subtotal, discountAmount, discountApplies, shipping, tax, total }
}
