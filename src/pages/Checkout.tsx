import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatINR } from '../data/products'
import { site } from '../data/site'
import ProductArt from '../components/ProductArt'
import { HeatSafeBadge } from '../components/UI'
import { PageMeta } from '../lib/seo'
import { useCart, type Order } from '../store/cart'
import { cn, track } from '../lib/motion'
import { isPreview } from '../content/business'

const states = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other / UT',
]

const slots = [
  { id: 'standard', label: 'Standard delivery', note: '3–5 working days, insulated' },
  { id: 'express', label: 'Express', note: '1–2 working days, metro pincodes', fee: 180 },
  { id: 'dated', label: 'Choose a date', note: 'We will schedule dispatch so it lands that day' },
]

const payments = [
  { id: 'upi', label: 'UPI', note: 'GPay, PhonePe, Paytm' },
  { id: 'card', label: 'Credit / debit card', note: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net banking', note: 'All major Indian banks' },
  { id: 'cod', label: 'Cash on delivery', note: '₹40 handling fee · select pincodes' },
]

const steps = ['Contact', 'Address', 'Delivery', 'Payment']

export default function Checkout() {
  const { lines, subtotal, gstIncluded, placeOrder, count } = useCart()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [slot, setSlot] = useState('standard')
  const [payment, setPayment] = useState('upi')
  const [form, setForm] = useState({
    email: '',
    phone: '',
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    landmark: '',
    city: '',
    state: 'Kerala',
    pincode: '',
    noteOption: 'none',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)

  const slotFee = slot === 'express' ? 180 : 0
  const codFee = payment === 'cod' ? 40 : 0
  const shipping = subtotal >= site.freeShippingThreshold ? 0 : 99
  const total = subtotal + shipping + slotFee + codFee

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((prev) => ({ ...prev, [k]: '' }))
  }

  const validate = (which: number) => {
    const e: Record<string, string> = {}
    if (which === 0) {
      if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Add a valid email for your receipt.'
      if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) e.phone = 'Add a 10-digit Indian mobile number.'
      if (!form.firstName.trim()) e.firstName = 'We need a name for the parcel.'
    }
    if (which === 1) {
      if (!form.address1.trim()) e.address1 = 'Add the street and house number.'
      if (!form.city.trim()) e.city = 'Add your city.'
      if (!/^[1-9]\d{5}$/.test(form.pincode)) e.pincode = 'Add a valid 6-digit pincode.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (!validate(step)) return
    if (step === 0) track('begin_checkout', { value: subtotal, currency: 'INR' })
    setStep((s) => Math.min(3, s + 1))
  }

  const pay = () => {
    if (!validate(1)) {
      setStep(1)
      return
    }
    setProcessing(true)
    // Mock Razorpay-style flow. Replace with razorpay.createOrder + handler.
    setTimeout(() => {
      const order: Order = {
        id: `KAA-${Math.floor(1000 + Math.random() * 9000)}`,
        lines,
        subtotal,
        shipping: shipping + slotFee + codFee,
        gst: gstIncluded,
        total,
        name: `${form.firstName} ${form.lastName}`.trim(),
        email: form.email,
        phone: form.phone,
        address: `${form.address1}${form.address2 ? ', ' + form.address2 : ''}${form.landmark ? ', near ' + form.landmark : ''}`,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        slot: slots.find((s) => s.id === slot)?.label ?? '',
        payment: payments.find((p) => p.id === payment)?.label ?? '',
        placedAt: new Date().toISOString(),
      }
      track('purchase', { transaction_id: order.id, value: total, currency: 'INR', items: lines.length })
      placeOrder(order)
      setProcessing(false)
      nav(`/order/${order.id}`)
    }, 1500)
  }

  const summary = useMemo(
    () => (
      <aside className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
        <div className="rounded-2xl border border-cocoa/14 p-5">
          <p className="text-[0.68rem] uppercase tracking-[0.18em] text-cocoa/45">Your box</p>
          <ul className="mt-4 space-y-3">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-3">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-[8px] bg-ganache">
                  <ProductArt art={l.art} accent={l.accent} />
                  <span className="tnum absolute right-0 top-0 grid h-4 w-4 place-items-center rounded-bl bg-cocoa text-[0.6rem] text-cream">
                    {l.qty}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.8rem] font-semibold">{l.title}</p>
                  <p className="text-[0.68rem] text-cocoa/50">{l.subtitle}</p>
                  {l.note && <p className="truncate text-[0.66rem] italic text-cocoa/45">“{l.note}”</p>}
                </div>
                <span className="tnum text-[0.78rem]">{formatINR(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-2 border-t border-cocoa/12 pt-4 text-[0.78rem]">
            <Row label="Subtotal" value={formatINR(subtotal)} />
            <Row label="Shipping" value={shipping === 0 ? 'Free' : formatINR(shipping)} />
            {slotFee > 0 && <Row label="Express" value={formatINR(slotFee)} />}
            {codFee > 0 && <Row label="COD handling" value={formatINR(codFee)} />}
            <Row label="GST (18%, included)" value={formatINR(gstIncluded)} muted />
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-cocoa/14 pt-3">
            <span className="text-[0.82rem] font-semibold">Total</span>
            <span className="display tnum text-[1.7rem]">{formatINR(total)}</span>
          </div>
          <div className="mt-3">
            <HeatSafeBadge tone="light" />
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-cocoa/[0.04] p-4 text-[0.72rem] leading-relaxed text-cocoa/55">
          <p className="font-semibold text-cocoa/75">A note on summer orders</p>
          If your pincode is above 38°C at dispatch we will email a safer date rather than ship chocolate that
          will not survive.
        </div>
      </aside>
    ),
    [lines, subtotal, shipping, slotFee, codFee, gstIncluded, total],
  )

  if (count === 0) {
    return (
      <div className="grid min-h-[80vh] place-items-center bg-cream pad-x text-cocoa on-cream">
        <div className="text-center">
          <p className="eyebrow !text-cocoa/50">Checkout</p>
          <p className="display mt-3 text-[2.4rem] leading-tight">Your box is empty.</p>
          <p className="mx-auto mt-3 max-w-[34ch] text-[0.88rem] text-cocoa/60">
            Add a bar or build a nine-piece box, and we will meet you back here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>Shop chocolate</Link>
            <Link to="/gifting" className="btn btn-outline">Build a box</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageMeta title="Checkout" description="Complete your order — contact, Indian delivery address, delivery slot and payment." />
      <div className="bg-cream pad-x pb-24 pt-[calc(var(--header-h)+2rem)] text-cocoa on-cream">
        <div className="shell">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="eyebrow !text-cocoa/50">Checkout</p>
              <h1 className="display mt-2 text-[clamp(2rem,4.4vw,3.2rem)] leading-none">Nearly there.</h1>
            </div>
            <Link to="/shop" className="text-[0.76rem] text-cocoa/55 underline underline-offset-4">
              Keep shopping
            </Link>
          </div>

          {/* steps */}
          <ol className="mt-8 flex flex-wrap gap-2">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <button
                  onClick={() => i < step && setStep(i)}
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-3.5 py-2 text-[0.72rem] transition-colors',
                    i === step ? 'border-cocoa bg-cocoa text-cream' : i < step ? 'border-cocoa/30 text-cocoa' : 'border-cocoa/15 text-cocoa/40',
                  )}
                  aria-current={i === step ? 'step' : undefined}
                  disabled={i > step}
                >
                  <span className="tnum">{i < step ? '✓' : `0${i + 1}`}</span>
                  {s}
                </button>
                {i < steps.length - 1 && <span className="h-px w-3 bg-cocoa/20" />}
              </li>
            ))}
          </ol>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div>
              {step === 0 && (
                <section aria-label="Contact details" style={{ animation: 'fadeUp .5s var(--ease-out-expo)' }}>
                  <h2 className="display text-[1.6rem]">Where do we send the receipt?</h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="field-label" htmlFor="ck-email">Email</label>
                      <input id="ck-email" type="email" className="field" value={form.email} onChange={set('email')} placeholder="you@email.com" autoComplete="email" aria-invalid={!!errors.email} />
                      {errors.email && <p className="mt-1 text-[0.72rem] text-raspberry">{errors.email}</p>}
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ck-phone">Mobile</label>
                      <input id="ck-phone" className="field" value={form.phone} onChange={set('phone')} placeholder="10-digit mobile" autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} />
                      {errors.phone && <p className="mt-1 text-[0.72rem] text-raspberry">{errors.phone}</p>}
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ck-first">First name</label>
                      <input id="ck-first" className="field" value={form.firstName} onChange={set('firstName')} autoComplete="given-name" aria-invalid={!!errors.firstName} />
                      {errors.firstName && <p className="mt-1 text-[0.72rem] text-raspberry">{errors.firstName}</p>}
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ck-last">Last name</label>
                      <input id="ck-last" className="field" value={form.lastName} onChange={set('lastName')} autoComplete="family-name" />
                    </div>
                  </div>
                  <p className="mt-3 text-[0.7rem] text-cocoa/45">
                    We use your mobile only for delivery updates. No marketing texts unless you opt in.
                  </p>
                </section>
              )}

              {step === 1 && (
                <section aria-label="Delivery address" style={{ animation: 'fadeUp .5s var(--ease-out-expo)' }}>
                  <h2 className="display text-[1.6rem]">Where is it going?</h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="field-label" htmlFor="ck-a1">Flat, house no., building, street</label>
                      <input id="ck-a1" className="field" value={form.address1} onChange={set('address1')} autoComplete="address-line1" aria-invalid={!!errors.address1} />
                      {errors.address1 && <p className="mt-1 text-[0.72rem] text-raspberry">{errors.address1}</p>}
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ck-a2">Area, colony</label>
                      <input id="ck-a2" className="field" value={form.address2} onChange={set('address2')} autoComplete="address-line2" />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ck-landmark">Landmark <span className="normal-case tracking-normal opacity-60">(optional)</span></label>
                      <input id="ck-landmark" className="field" value={form.landmark} onChange={set('landmark')} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ck-city">City</label>
                      <input id="ck-city" className="field" value={form.city} onChange={set('city')} autoComplete="address-level2" aria-invalid={!!errors.city} />
                      {errors.city && <p className="mt-1 text-[0.72rem] text-raspberry">{errors.city}</p>}
                    </div>
                    <div>
                      <label className="field-label" htmlFor="ck-pin">Pincode</label>
                      <input id="ck-pin" className="field" value={form.pincode} onChange={set('pincode')} inputMode="numeric" maxLength={6} placeholder="682001" autoComplete="postal-code" aria-invalid={!!errors.pincode} />
                      {errors.pincode && <p className="mt-1 text-[0.72rem] text-raspberry">{errors.pincode}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="field-label" htmlFor="ck-state">State</label>
                      <select id="ck-state" className="field" value={form.state} onChange={set('state')} autoComplete="address-level1">
                        {states.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <fieldset className="sm:col-span-2">
                      <legend className="field-label">Gift note</legend>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'none', label: 'No note' },
                          { id: 'handwritten', label: 'Handwritten card (+₹0)' },
                          { id: 'digital', label: 'Email the recipient' },
                        ].map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            className="chip"
                            data-active={form.noteOption === o.id}
                            onClick={() => setForm((f) => ({ ...f, noteOption: o.id }))}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                  <p className="mt-3 text-[0.7rem] text-cocoa/45">We deliver to every serviceable Indian pincode. Remote islands may take longer.</p>
                </section>
              )}

              {step === 2 && (
                <section aria-label="Delivery slot" style={{ animation: 'fadeUp .5s var(--ease-out-expo)' }}>
                  <h2 className="display text-[1.6rem]">When should it arrive?</h2>
                  <div className="mt-5 space-y-2.5">
                    {slots.map((s) => (
                      <label
                        key={s.id}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors',
                          slot === s.id ? 'border-cocoa bg-cocoa/[0.04]' : 'border-cocoa/15 hover:border-cocoa/35',
                        )}
                      >
                        <input
                          type="radio"
                          name="slot"
                          value={s.id}
                          checked={slot === s.id}
                          onChange={() => setSlot(s.id)}
                          className="mt-1 accent-[#1e120c]"
                        />
                        <span className="flex-1">
                          <span className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-[0.88rem] font-semibold">{s.label}</span>
                            <span className="tnum text-[0.76rem] text-cocoa/55">{s.fee ? `+${formatINR(s.fee)}` : s.id === 'standard' ? 'Included' : ''}</span>
                          </span>
                          <span className="mt-0.5 block text-[0.76rem] text-cocoa/55">{s.note}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {slot === 'dated' && (
                    <div className="mt-4">
                      <label className="field-label" htmlFor="ck-date">Preferred delivery date</label>
                      <input id="ck-date" type="date" className="field" min={new Date().toISOString().slice(0, 10)} />
                      <p className="mt-1 text-[0.7rem] text-cocoa/45">We will confirm by email; festive dates book out early.</p>
                    </div>
                  )}
                  <div className="mt-5 rounded-xl bg-gold/10 p-4 text-[0.78rem] leading-relaxed text-cocoa/70">
                    <p className="font-semibold text-cocoa">Heat-safe, always.</p>
                    Chocolate ships in an insulated liner with a cool pack. We pack Monday to Thursday so nothing
                    waits in a depot over a weekend.
                  </div>
                </section>
              )}

              {step === 3 && (
                <section aria-label="Payment" style={{ animation: 'fadeUp .5s var(--ease-out-expo)' }}>
                  <h2 className="display text-[1.6rem]">How would you like to pay?</h2>
                  <p className="mt-1 text-[0.76rem] text-cocoa/50">
                    Demo payment — no card is charged and no details are stored.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    {payments.map((p) => (
                      <label
                        key={p.id}
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors',
                          payment === p.id ? 'border-cocoa bg-cocoa/[0.04]' : 'border-cocoa/15 hover:border-cocoa/35',
                        )}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={p.id}
                          checked={payment === p.id}
                          onChange={() => setPayment(p.id)}
                          className="accent-[#1e120c]"
                        />
                        <span className="flex-1">
                          <span className="block text-[0.88rem] font-semibold">{p.label}</span>
                          <span className="block text-[0.74rem] text-cocoa/55">{p.note}</span>
                        </span>
                        <span className="text-[0.62rem] uppercase tracking-[0.12em] text-cocoa/35">Razorpay</span>
                      </label>
                    ))}
                  </div>

                  {payment === 'upi' && (
                    <div className="mt-4">
                      <label className="field-label" htmlFor="ck-upi">UPI ID</label>
                      <input id="ck-upi" className="field" placeholder="yourname@okhdfcbank" />
                    </div>
                  )}
                  {payment === 'card' && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="field-label" htmlFor="ck-card">Card number</label>
                        <input id="ck-card" className="field tnum" placeholder="4242 4242 4242 4242" inputMode="numeric" />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="ck-exp">Expiry</label>
                        <input id="ck-exp" className="field tnum" placeholder="MM / YY" />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="ck-cvv">CVV</label>
                        <input id="ck-cvv" className="field tnum" placeholder="123" inputMode="numeric" maxLength={4} />
                      </div>
                    </div>
                  )}

                  <button
                    onClick={pay}
                    disabled={processing}
                    className="btn mt-6 w-full !min-h-[52px] !text-[0.86rem]"
                    style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}
                  >
                    {processing ? (
                      <span className="flex items-center gap-2">
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-cream/30 border-t-cream" />
                        Confirming with the kitchen…
                      </span>
                    ) : (
                      `Pay ${formatINR(total)}`
                    )}
                  </button>
                  <p className="mt-2 text-center text-[0.68rem] text-cocoa/45">
                    {isPreview
                      ? 'Design preview — payment is simulated and no order will be placed.'
                      : 'By paying you accept our terms and returns policy.'}
                  </p>
                </section>
              )}

              {step < 3 && (
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className={cn('text-[0.78rem] text-cocoa/55 underline underline-offset-4', step === 0 && 'invisible')}
                  >
                    Back
                  </button>
                  <button onClick={next} className="btn" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
                    Continue to {steps[step + 1].toLowerCase()}
                  </button>
                </div>
              )}
            </div>

            {summary}
          </div>
        </div>
      </div>
    </>
  )
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={cn('flex justify-between', muted ? 'text-cocoa/50' : 'text-cocoa/70')}>
      <span>{label}</span>
      <span className="tnum">{value}</span>
    </div>
  )
}

