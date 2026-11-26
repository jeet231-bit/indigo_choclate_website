import { useMemo, useState } from 'react'
import { boxSizes, formatINR, products } from '../data/products'
import { useCart } from '../store/cart'
import ProductArt from './ProductArt'
import { cn, prefersReduced } from '../lib/motion'

const fillers = [
  { id: 'f1', name: 'Idukki 70%', accent: '#C9A45C', art: 'bar' as const, note: 'Fig, cocoa nib' },
  { id: 'f2', name: 'Sea Salt Caramel', accent: '#B8344F', art: 'bonbons' as const, note: 'Burnt caramel' },
  { id: 'f3', name: 'Pistachio Praline', accent: '#8DA35B', art: 'praline' as const, note: 'Roasted pistachio' },
  { id: 'f4', name: 'Raspberry & Rose', accent: '#B8344F', art: 'bonbons' as const, note: 'Rose, raspberry' },
  { id: 'f5', name: 'Sugar-free 78%', accent: '#C9A45C', art: 'sugarfree' as const, note: 'Dried cherry' },
  { id: 'f6', name: 'Hazelnut Crunch', accent: '#8DA35B', art: 'praline' as const, note: 'Toasted hazelnut' },
  { id: 'f7', name: 'Orange Zest Ganache', accent: '#E07A2F', art: 'bonbons' as const, note: 'Zest, cream' },
  { id: 'f8', name: 'Burnt Caramel', accent: '#C9A45C', art: 'bonbons' as const, note: 'Salt, cream' },
]

export function BoxBuilder({ compact = false }: { compact?: boolean }) {
  const [sizeIdx, setSizeIdx] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [active, setActive] = useState(0)
  const [note, setNote] = useState('')
  const { addCustom, openDrawer } = useCart()
  const size = boxSizes[sizeIdx]
  const accent = fillers[active].accent

  const slots = useMemo(() => Array.from({ length: size.slots }), [size.slots])

  const changeSize = (i: number) => {
    setSizeIdx(i)
    setSelected((prev) => prev.slice(0, boxSizes[i].slots))
  }

  const place = (slotIdx: number) => {
    setSelected((prev) => {
      const next = [...prev]
      if (next[slotIdx]) {
        next[slotIdx] = fillers[active].id
        return next
      }
      next[slotIdx] = fillers[active].id
      return next
    })
  }

  const clearSlot = (slotIdx: number) => {
    setSelected((prev) => {
      const next = [...prev]
      next.splice(slotIdx, 1)
      return next.filter(Boolean)
    })
  }

  const filled = selected.filter(Boolean).length
  const remaining = size.slots - filled
  const canAdd = filled === size.slots

  const submit = () => {
    if (!canAdd) return
    addCustom({
      productId: 'custom-box',
      title: `${size.label} box · ${size.slots} pieces`,
      subtitle: `Built by you${note ? ' · with note' : ''}`,
      price: size.price,
      qty: 1,
      accent: '#E07A2F',
      art: 'hamper',
      note,
      custom: { pieces: selected, slotCount: size.slots },
    })
    openDrawer()
  }

  return (
    <div className={cn('grid gap-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14', compact && 'gap-6')}>
      {/* the box */}
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            {boxSizes.map((s, i) => (
              <button
                key={s.slots}
                onClick={() => changeSize(i)}
                className="chip chip-dark"
                data-active={i === sizeIdx}
                aria-pressed={i === sizeIdx}
              >
                {s.slots} · {s.label}
              </button>
            ))}
          </div>
          <p className="tnum text-[0.72rem] text-milk/60">
            {filled}/{size.slots} placed
          </p>
        </div>

        <div
          className="relative rounded-[22px] border border-gold/25 p-3 sm:p-6"
          style={{
            background:
              'radial-gradient(120% 100% at 20% 0%, #3d2718 0%, #241509 55%, #1a0f09 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255,240,215,.12), 0 30px 70px -30px rgba(0,0,0,.6)',
          }}
        >
          <div
            className="grid gap-2 sm:gap-3"
            style={{
              gridTemplateColumns: `repeat(${size.slots === 4 ? 2 : 4}, minmax(0,1fr))`,
            }}
          >
            {slots.map((_, i) => {
              const id = selected[i]
              const filler = fillers.find((f) => f.id === id)
              return (
                <div key={i} className="relative">
                  <button
                    type="button"
                    onClick={() => place(i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      const idx = Number(e.dataTransfer.getData('text/filler'))
                      if (!Number.isNaN(idx)) {
                        setActive(idx)
                        place(i)
                      }
                    }}
                    className={cn(
                      'group relative aspect-square w-full overflow-hidden rounded-[14px] border transition-all duration-500',
                      filler
                        ? 'border-gold/40 bg-[#2a190f]'
                        : 'border-dashed border-cream/22 bg-cream/[0.03] hover:border-gold/60 hover:bg-cream/[0.06]',
                    )}
                    aria-label={filler ? `Slot ${i + 1}, ${filler.name}. Tap to replace.` : `Empty slot ${i + 1}. Tap to place ${fillers[active].name}.`}
                  >
                    {filler ? (
                      <>
                        <div
                          className="absolute inset-0"
                          style={{
                            animation: prefersReduced() ? undefined : 'dropIn .5s var(--ease-out-expo)',
                          }}
                        >
                          <ProductArt art={filler.art} accent={filler.accent} />
                        </div>
                        <span className="absolute inset-x-0 bottom-0 truncate bg-cocoa/70 px-1.5 py-1 text-[0.54rem] uppercase tracking-[0.08em] text-cream/80 backdrop-blur-sm">
                          {filler.name}
                        </span>
                      </>
                    ) : (
                      <span className="grid h-full place-items-center text-[0.62rem] text-cream/30 transition-colors group-hover:text-gold">
                        <span className="flex flex-col items-center gap-1">
                          <span className="text-[1rem] leading-none">+</span>
                          <span className="uppercase tracking-[0.12em]">Slot</span>
                        </span>
                      </span>
                    )}
                  </button>
                  {filler && (
                    <button
                      onClick={() => clearSlot(i)}
                      className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-cream text-[0.6rem] font-bold text-cocoa opacity-0 shadow transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                      style={{ opacity: undefined }}
                      aria-label={`Remove chocolate from slot ${i + 1}`}
                    >
                      ×
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-cream/12 pt-3">
            <p className="text-[0.66rem] uppercase tracking-[0.16em] text-gold/80">
              {remaining === 0 ? 'Box complete' : `${remaining} slot${remaining === 1 ? '' : 's'} left`}
            </p>
            <p className="tnum text-[0.86rem] font-semibold text-cream">{formatINR(size.price)}</p>
          </div>
        </div>

        <p className="mt-3 text-[0.7rem] text-milk/45">
          Tap a chocolate below, then tap a slot. Or drag it in. {size.note}.
        </p>
      </div>

      {/* picker + note */}
      <div className="flex flex-col">
        <div className="grid grid-cols-4 gap-2">
          {fillers.map((f, i) => (
            <button
              key={f.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/filler', String(i))
                e.dataTransfer.effectAllowed = 'copy'
              }}
              onClick={() => setActive(i)}
              className={cn(
                'group relative aspect-square overflow-hidden rounded-full border-2 transition-all duration-400',
                active === i ? 'border-gold' : 'border-transparent hover:border-cream/25',
              )}
              style={{ boxShadow: active === i ? '0 0 0 4px rgba(201,164,92,.16)' : undefined }}
              aria-pressed={active === i}
              aria-label={`Select ${f.name}`}
            >
              <span className="absolute inset-0" style={{ background: '#241509' }}>
                <ProductArt art={f.art} accent={f.accent} />
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-cream/12 p-4">
          <p className="text-[0.62rem] uppercase tracking-[0.18em] text-gold">Selected piece</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.9rem] font-semibold text-cream">{fillers[active].name}</p>
              <p className="text-[0.72rem] text-milk/55">{fillers[active].note}</p>
            </div>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: accent }} />
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="box-note" className="field-label !text-milk/55">
            Personalised note <span className="normal-case tracking-normal opacity-60">(optional)</span>
          </label>
          <textarea
            id="box-note"
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 180))}
            placeholder="For Meera — happy birthday, from all of us."
            rows={3}
            className="field resize-none text-cream"
            style={{ borderColor: 'rgba(246,237,225,.2)' }}
          />
          <div className="mt-1 flex justify-between text-[0.66rem] text-milk/40">
            <span>Written by hand on our letterpress card.</span>
            <span className="tnum">{note.length}/180</span>
          </div>
        </div>

        <button
          onClick={submit}
          disabled={!canAdd}
          className={cn('btn mt-5 w-full', !canAdd && 'cursor-not-allowed opacity-45')}
          style={{ background: canAdd ? 'var(--color-cream)' : 'rgba(246,237,225,.16)', color: canAdd ? 'var(--color-cocoa)' : 'var(--color-cream)' }}
        >
          {canAdd ? `Add box to cart · ${formatINR(size.price)}` : `Place ${remaining} more piece${remaining === 1 ? '' : 's'}`}
        </button>
        <p className="mt-2 text-center text-[0.66rem] text-milk/40">
          GST included · Packed the morning it ships
        </p>
      </div>
    </div>
  )
}

export const productCount = products.length
