import { CheckoutForm } from '@/components/checkout/checkout-form'

export default function Page() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <span className="font-serif text-2xl tracking-tight">Fieldwork</span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Secure checkout
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
        <h1 className="sr-only">Checkout</h1>
        <CheckoutForm />
      </main>
    </div>
  )
}
