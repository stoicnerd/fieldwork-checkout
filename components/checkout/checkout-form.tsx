'use client'

import { useState } from 'react'
import { Lock } from 'lucide-react'
import type { CartItem, Discount } from '@/lib/checkout'
import { MAX_QUANTITY, calculateTotals, formatPrice, initialCart } from '@/lib/checkout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { OrderSummary } from './order-summary'
import { OrderConfirmation } from './order-confirmation'

function Field({
  id,
  label,
  className,
  ...props
}: { id: string; label: string } & React.ComponentProps<'input'>) {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ''}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} required className="h-10 bg-card" {...props} />
    </div>
  )
}

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits
}

export function CheckoutForm() {
  const [items, setItems] = useState<CartItem[]>(initialCart)
  const [discount, setDiscount] = useState<Discount | null>(null)
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [placedOrder, setPlacedOrder] = useState<{ email: string; total: number } | null>(null)

  const [totals, setTotals] = useState(() => calculateTotals(initialCart, null))

  function updateQuantity(id: string, quantity: number) {
    const nextItems =
      quantity <= 0
        ? items.filter((item) => item.id !== id)
        : items.map((item) =>
            item.id === id ? { ...item, quantity: Math.min(quantity, MAX_QUANTITY) } : item,
          )
    setItems(nextItems)
    setTotals(calculateTotals(nextItems, discount))
  }

  function handleApplyDiscount(nextDiscount: Discount) {
    setDiscount(nextDiscount)
    setTotals(calculateTotals(items, nextDiscount))
  }

  function handleRemoveDiscount() {
    setDiscount(null)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '')
    setPlacedOrder({ email, total: totals.total })
  }

  if (placedOrder) {
    return <OrderConfirmation email={placedOrder.email} total={placedOrder.total} />
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
      <form onSubmit={handleSubmit} className="order-2 flex flex-col gap-10 lg:order-1">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 font-serif text-xl">Contact</legend>
          <Field id="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" />
        </fieldset>

        <fieldset className="grid grid-cols-2 gap-4">
          <legend className="mb-4 font-serif text-xl">Shipping</legend>
          <Field id="firstName" label="First name" autoComplete="given-name" />
          <Field id="lastName" label="Last name" autoComplete="family-name" />
          <Field id="address" label="Address" autoComplete="street-address" className="col-span-2" />
          <Field id="city" label="City" autoComplete="address-level2" />
          <Field id="zip" label="ZIP code" autoComplete="postal-code" inputMode="numeric" />
        </fieldset>

        <fieldset className="grid grid-cols-2 gap-4">
          <legend className="mb-4 font-serif text-xl">Payment</legend>
          <Field
            id="cardNumber"
            label="Card number"
            autoComplete="cc-number"
            inputMode="numeric"
            placeholder="1234 5678 9012 3456"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
            pattern="(\d{4} ){3}\d{4}"
            title="Enter a 16-digit card number"
            className="col-span-2"
          />
          <Field
            id="expiry"
            label="Expiry"
            autoComplete="cc-exp"
            inputMode="numeric"
            placeholder="MM / YY"
            value={expiry}
            onChange={(e) => setExpiry(formatExpiry(e.target.value))}
            pattern="(0[1-9]|1[0-2]) / \d{2}"
            title="Enter expiry as MM / YY"
          />
          <Field
            id="cvc"
            label="CVC"
            autoComplete="cc-csc"
            inputMode="numeric"
            placeholder="123"
            maxLength={4}
            pattern="\d{3,4}"
            title="Enter the 3 or 4 digit code"
          />
        </fieldset>

        <div className="flex flex-col gap-3">
          <Button type="submit" size="lg" className="h-12 text-base" disabled={items.length === 0}>
            <Lock aria-hidden="true" />
            Pay {formatPrice(totals.total)}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            This is a demo checkout. No payment will be processed.
          </p>
        </div>
      </form>

      <aside className="order-1 lg:order-2">
        <div className="rounded-2xl bg-card p-6 ring-1 ring-border lg:sticky lg:top-8">
          <OrderSummary
            items={items}
            discount={discount}
            totals={totals}
            onQuantityChange={updateQuantity}
            onApplyDiscount={handleApplyDiscount}
            onRemoveDiscount={handleRemoveDiscount}
          />
        </div>
      </aside>
    </div>
  )
}
