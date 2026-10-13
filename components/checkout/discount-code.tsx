'use client'

import { useState, useTransition } from 'react'
import { Tag, X } from 'lucide-react'
import { applyDiscount } from '@/app/actions'
import type { Discount } from '@/lib/checkout'
import { formatPrice } from '@/lib/checkout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Props = {
  discount: Discount | null
  applies: boolean
  onApply: (discount: Discount) => void
  onRemove: () => void
}

export function DiscountCode({ discount, applies, onApply, onRemove }: Props) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function submit() {
    setError(null)
    startTransition(async () => {
      const result = await applyDiscount(code)
      if (result.ok) {
        onApply(result.discount)
        setCode('')
      } else {
        setError(result.error)
      }
    })
  }

  if (discount) {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-foreground/25 bg-secondary px-3 py-2">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <Tag className="size-4 shrink-0 text-success" aria-hidden="true" />
            <span className="font-medium tracking-wide">{discount.code}</span>
            <span className="truncate text-muted-foreground">{discount.label}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onRemove}
            aria-label={`Remove discount code ${discount.code}`}
          >
            <X />
          </Button>
        </div>
        {!applies && discount.minSubtotal ? (
          <p className="text-xs text-destructive">
            Add items to reach {formatPrice(discount.minSubtotal)} to use this code.
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="discount-code">Discount code</Label>
      <div className="flex gap-2">
        <Input
          id="discount-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            submit()
          }}
          placeholder="e.g. WELCOME10"
          autoComplete="off"
          autoCapitalize="characters"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'discount-error' : 'discount-hint'}
          className="h-10 bg-card uppercase placeholder:normal-case"
        />
        <Button
          type="button"
          variant="outline"
          onClick={submit}
          disabled={isPending || !code.trim()}
          className="h-10 px-4"
        >
          {isPending ? 'Applying…' : 'Apply'}
        </Button>
      </div>
      {error ? (
        <p id="discount-error" role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : (
        <p id="discount-hint" className="text-xs text-muted-foreground">
          Try WELCOME10, SAVE25, or FREESHIP
        </p>
      )}
    </div>
  )
}
