import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Eye, EyeOff, Minus, X } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { supabase } from '../../lib/supabase.js'

const FORMS = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment / Cream', 'Drops', 'Inhaler', 'Sachet', 'Other']
const CATEGORIES = ['Fever & Pain', 'Cold & Allergy', 'Stomach & Digestion', 'Diabetes', 'Heart & BP', 'Antibiotics', 'Vitamins & Supplements', 'First Aid', 'Other']
const EMPTY = { name: '', generic_name: '', strength: '', form: 'Tablet', category: '', manufacturer: '', mrp: '', price: '', stock_qty: '0', low_stock_threshold: '10', requires_prescription: false, is_active: true }

const money = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const statusOf = (m) => (m.stock_qty <= 0 ? 'out' : m.stock_qty <= m.low_stock_threshold ? 'low' : 'in')
const STATUS = {
  in: ['In stock', 'bg-mint-100 text-mint-700'],
  low: ['Low stock', 'bg-alert-50 text-alert-700'],
  out: ['Out of stock', 'bg-red-50 text-red-700'],
}

const toForm = (m) => ({
  ...EMPTY, ...m,
  generic_name: m.generic_name ?? '', strength: m.strength ?? '', form: m.form ?? 'Other',
  category: m.category ?? '', manufacturer: m.manufacturer ?? '',
  mrp: m.mrp ?? '', price: String(m.price), stock_qty: String(m.stock_qty), low_stock_threshold: String(m.low_stock_threshold),
})
const nn = (s) => (s.trim() === '' ? null : s.trim())
const toRow = (f) => ({
  name: f.name.trim(), generic_name: nn(f.generic_name), strength: nn(f.strength), form: nn(f.form || ''),
  category: nn(f.category), manufacturer: nn(f.manufacturer),
  mrp: f.mrp === '' ? null : Number(f.mrp), price: Number(f.price),
  stock_qty: parseInt(f.stock_qty, 10), low_stock_threshold: parseInt(f.low_stock_threshold, 10),
  requires_prescription: f.requires_prescription, is_active: f.is_active,
})

function validate(f) {
  const e = {}
  if (f.name.trim().length < 2) e.name = 'Enter the medicine name.'
  const price = Number(f.price)
  if (f.price === '' || Number.isNaN(price) || price < 0) e.price = 'Enter a valid selling price.'
  if (f.mrp !== '') {
    const mrp = Number(f.mrp)
    if (Number.isNaN(mrp) || mrp < 0) e.mrp = 'Enter a valid MRP.'
    else if (!e.price && price > mrp) e.price = 'Selling price cannot be higher than MRP.'
  }
  if (!/^\d+$/.test(f.stock_qty)) e.stock_qty = 'Use a whole number.'
  if (!/^\d+$/.test(f.low_stock_threshold)) e.low_stock_threshold = 'Use a whole number.'
  return e
}

const Field = ({ label, id, error, children }) => (
  <div><label className="field-label" htmlFor={id}>{label}</label>{children}{error && <p className="field-error">{error}</p>}</div>
)

function MedicineForm({ initial, onClose, onSaved }) {
  const [f, setF] = useState(initial.id ? toForm(initial) : EMPTY)
  const [err, setErr] = useState({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const submit = async (e) => {
    e.preventDefault()
    const er = validate(f)
    setErr(er)
    if (Object.keys(er).length) return
    setSaving(true)
    const row = toRow(f)
    const { error } = initial.id
      ? await supabase.from('medicines').update(row).eq('id', initial.id)
      : await supabase.from('medicines').insert(row)
    setSaving(false)
    if (error) return setServerError(error.message)
    onSaved(initial.id ? 'Medicine updated' : 'Medicine added')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} noValidate className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-lift sm:max-w-xl sm:rounded-card sm:p-7">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-2xl">{initial.id ? 'Edit medicine' : 'Add medicine'}</h2>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-brand-50" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Medicine name *" id="m-name" error={err.name}><input id="m-name" className="field" value={f.name} onChange={set('name')} /></Field></div>
          <Field label="Generic / salt" id="m-gen"><input id="m-gen" className="field" value={f.generic_name} onChange={set('generic_name')} /></Field>
          <Field label="Strength" id="m-str"><input id="m-str" className="field" placeholder="e.g. 500 mg" value={f.strength} onChange={set('strength')} /></Field>
          <Field label="Form" id="m-form"><select id="m-form" className="field" value={f.form} onChange={set('form')}>{FORMS.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Category" id="m-cat">
            <input id="m-cat" list="m-cats" className="field" value={f.category} onChange={set('category')} />
            <datalist id="m-cats">{CATEGORIES.map((x) => <option key={x} value={x} />)}</datalist>
          </Field>
          <div className="sm:col-span-2"><Field label="Manufacturer" id="m-man"><input id="m-man" className="field" value={f.manufacturer} onChange={set('manufacturer')} /></Field></div>
          <Field label="MRP (₹)" id="m-mrp" error={err.mrp}><input id="m-mrp" inputMode="decimal" className="field" value={f.mrp} onChange={set('mrp')} /></Field>
          <Field label="Selling price (₹) *" id="m-price" error={err.price}><input id="m-price" inputMode="decimal" className="field" value={f.price} onChange={set('price')} /></Field>
          <Field label="Stock quantity *" id="m-stock" error={err.stock_qty}><input id="m-stock" inputMode="numeric" className="field" value={f.stock_qty} onChange={set('stock_qty')} /></Field>
          <Field label="Low-stock alert at" id="m-low" error={err.low_stock_threshold}><input id="m-low" inputMode="numeric" className="field" value={f.low_stock_threshold} onChange={set('low_stock_threshold')} /></Field>
        </div>

        <div className="mt-5 space-y-3">
          <label className="flex items-center gap-3 text-sm font-semibold text-ink"><input type="checkbox" className="h-5 w-5 accent-brand-600" checked={f.requires_prescription} onChange={set('requires_prescription')} />Needs a prescription</label>
          <label className="flex items-center gap-3 text-sm font-semibold text-ink"><input type="checkbox" className="h-5 w-5 accent-brand-600" checked={f.is_active} onChange={set('is_active')} />Show on website</label>
        </div>

        {serverError && <p role="alert" className="field-error mt-4">{serverError}</p>}
        <div className="mt-6 flex gap-3">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving} className="flex-1">Save</Button>
        </div>
      </form>
    </div>
  )
}

export default function AdminMedicines() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null)
  const [toast, setToast] = useState('')

  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2500) }

  const load = async () => {
    setLoading(true)
    const { data, error: err } = await supabase.from('medicines').select('*').order('name')
    if (err) setError(`Could not load medicines. ${err.message}`)
    else { setItems(data); setError('') }
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const bump = async (m, d) => {
    const next = Math.max(0, m.stock_qty + d)
    if (next === m.stock_qty) return
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, stock_qty: next } : x)))
    const { error: err } = await supabase.from('medicines').update({ stock_qty: next }).eq('id', m.id)
    if (err) { flash('Could not update stock'); load() }
  }
  const toggle = async (m) => {
    const { error: err } = await supabase.from('medicines').update({ is_active: !m.is_active }).eq('id', m.id)
    if (err) return flash('Could not update')
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, is_active: !m.is_active } : x)))
  }
  const remove = async (m) => {
    if (!window.confirm(`Delete "${m.name}"? This cannot be undone.`)) return
    const { error: err } = await supabase.from('medicines').delete().eq('id', m.id)
    if (err) return flash('Could not delete')
    setItems((l) => l.filter((x) => x.id !== m.id))
    flash('Medicine deleted')
  }

  const counts = useMemo(() => ({
    all: items.length,
    low: items.filter((m) => statusOf(m) === 'low').length,
    out: items.filter((m) => statusOf(m) === 'out').length,
    hidden: items.filter((m) => !m.is_active).length,
  }), [items])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter((m) => {
      if (s && ![m.name, m.generic_name, m.manufacturer, m.category].some((v) => v?.toLowerCase().includes(s))) return false
      if (filter === 'low') return statusOf(m) === 'low'
      if (filter === 'out') return statusOf(m) === 'out'
      if (filter === 'hidden') return !m.is_active
      return true
    })
  }, [items, q, filter])

  const chips = [['all', 'All'], ['low', 'Low stock'], ['out', 'Out of stock'], ['hidden', 'Hidden']]

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl lg:text-4xl">Medicines</h1>
          <p className="mt-1 text-sm text-ink-soft">Set prices and stock. Changes show on the website right away.</p>
        </div>
        <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" aria-hidden /> Add medicine</Button>
      </div>

      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
        <input className="field pl-12" placeholder="Search name, salt, category or maker" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search medicines" />
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {chips.map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)} className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${filter === k ? 'border-brand-600 bg-brand-600 text-white' : 'border-surface-line bg-white text-ink-soft'}`}>
            {label} ({counts[k]})
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-6 rounded-control bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-card bg-white" />)}</div>
      ) : shown.length === 0 ? (
        <p className="mt-10 rounded-card border border-dashed border-brand-300 bg-white p-8 text-center text-ink-soft">
          {items.length === 0 ? 'No medicines yet. Tap "Add medicine" to start.' : 'No medicines match your search.'}
        </p>
      ) : (
        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((m) => {
            const [label, tone] = STATUS[statusOf(m)]
            return (
              <div key={m.id} className={`rounded-card border border-surface-line bg-white p-4 ${m.is_active ? '' : 'opacity-60'}`}>
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{m.name}</p>
                    <p className="text-sm text-ink-soft">{[m.strength, m.form].filter(Boolean).join(' · ')}</p>
                    {m.category && <p className="text-xs text-ink-faint">{m.category}</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-ink">{money(m.price)}</p>
                    {m.mrp != null && Number(m.mrp) > Number(m.price) && <p className="text-xs text-ink-faint line-through">{money(m.mrp)}</p>}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className={`badge ${tone}`}>{label}</span>
                  {m.requires_prescription && <span className="badge bg-brand-50 text-brand-700">Rx</span>}
                  {!m.is_active && <span className="badge bg-surface-tint text-ink-soft">Hidden</span>}
                </div>

                <div className="mt-3 flex items-center justify-between rounded-control bg-surface-tint px-3 py-2">
                  <span className="text-sm font-semibold text-ink-soft">Stock</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => bump(m, -1)} className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-sm" aria-label={`Decrease stock of ${m.name}`}><Minus className="h-4 w-4" /></button>
                    <span className="min-w-[3rem] text-center font-semibold text-ink">{m.stock_qty}</span>
                    <button onClick={() => bump(m, 1)} className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-sm" aria-label={`Increase stock of ${m.name}`}><Plus className="h-4 w-4" /></button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setEditing(m)}><Pencil className="h-4 w-4" aria-hidden />Edit</Button>
                  <Button size="sm" variant="secondary" onClick={() => toggle(m)}>{m.is_active ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}{m.is_active ? 'Hide' : 'Show'}</Button>
                  <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => remove(m)}><Trash2 className="h-4 w-4" aria-hidden />Delete</Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {editing && <MedicineForm initial={editing} onClose={() => setEditing(null)} onSaved={(msg) => { setEditing(null); flash(msg); load() }} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lift">{toast}</div>}
    </div>
  )
}
