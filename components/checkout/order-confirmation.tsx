import { Check } from 'lucide-react'
import { formatPrice } from '@/lib/checkout'

export function OrderConfirmation({ email, total }: { email: string; total: number }) {
  return (
    <section
      aria-live="polite"
      className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center"
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-6" aria-hidden="true" />
      </div>
      <h2 className="font-heading text-3xl font-medium">Thank you</h2>
      <p className="text-pretty text-muted-foreground">
        Your order of <span className="text-foreground">{formatPrice(total)}</span> is confirmed. A
        receipt is on its way to <span className="text-foreground">{email}</span>.
      </p>
    </section>
  )
}
