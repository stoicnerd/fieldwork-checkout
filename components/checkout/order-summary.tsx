'use client'

import Image from 'next/image'
import { Minus, Plus } from 'lucide-react'
import type { CartItem, Discount, calculateTotals } from '@/lib/checkout'
import { MAX_QUANTITY, formatPrice } from '@/lib/checkout'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { DiscountCode } from './discount-code'

type Props = {
  items: CartItem[]
  discount: Discount | null
  totals: ReturnType<typeof calculateTotals>
  onQuantityChange: (id: string, quantity: number) => void
  onApplyDiscount: (discount: Discount) => void
  onRemoveDiscount: () => void
}

export function OrderSummary({
  items,
  discount,
  totals,
  onQuantityChange,
  onApplyDiscount,
  onRemoveDiscount,
}: Props) {
  return (
    <section aria-labelledby="summary-heading" className="flex flex-col gap-6">
      <h2 id="summary-heading" className="font-heading text-xl font-medium">
        Your bag
      </h2>

      <ul className="flex flex-col gap-5">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-secondary">
              <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.variant}</p>
                </div>
                <p className="text-sm tabular-nums">{formatPrice(item.price * item.quantity)}</p>
              </div>
              <div className="flex items-center gap-1" role="group" aria-label={`Quantity for ${item.name}`}>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                  aria-label={item.quantity === 1 ? `Remove ${item.name}` : `Decrease quantity`}
                >
                  <Minus />
                </Button>
                <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
                  {item.quantity}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                  disabled={item.quantity >= MAX_QUANTITY}
                  aria-label="Increase quantity"
                >
                  <Plus />
                </Button>
              </div>
            </div>
          </li>
        ))}
        {items.length === 0 ? (
          <li className="text-sm text-muted-foreground">Your bag is empty.</li>
        ) : null}
      </ul>

      <Separator />

      <DiscountCode
        discount={discount}
        applies={totals.discountApplies}
        onApply={onApplyDiscount}
        onRemove={onRemoveDiscount}
      />

      <Separator />

      <dl className="flex flex-col gap-2.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.discountAmount > 0 ? (
          <div className="flex justify-between text-success">
            <dt>Discount ({discount?.code})</dt>
            <dd className="tabular-nums">−{formatPrice(totals.discountAmount)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="tabular-nums">
            {totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Estimated tax</dt>
          <dd className="tabular-nums">{formatPrice(totals.tax)}</dd>
        </div>
        <Separator className="my-1.5" />
        <div className="flex items-baseline justify-between">
          <dt className="font-medium">Total</dt>
          <dd className="font-serif text-2xl tabular-nums">{formatPrice(totals.total)}</dd>
        </div>
      </dl>
    </section>
  )
}
