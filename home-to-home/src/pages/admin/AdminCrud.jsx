import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Eye, EyeOff, X } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { supabase } from '../../lib/supabase.js'

const blank = (fields, d) => Object.fromEntries(fields.map((f) => [f.key, f.type === 'checkbox' ? Boolean(d[f.key]) : String(d[f.key] ?? '')]))
const fromRow = (fields, r) => Object.fromEntries(fields.map((f) => [f.key, f.type === 'checkbox' ? Boolean(r[f.key]) : r[f.key] == null ? '' : String(r[f.key])]))
function toRow(fields, v) {
  const o = {}
  for (const f of fields) {
    const x = v[f.key]
    if (f.type === 'checkbox') o[f.key] = Boolean(x)
    else if (f.type === 'number') o[f.key] = x === '' ? (f.zero ? 0 : null) : Number(x)
    else if (f.type === 'int') o[f.key] = x === '' ? (f.zero ? 0 : null) : parseInt(x, 10)
    else o[f.key] = x.trim() === '' ? null : x.trim()
  }
  return o
}
function check(fields, v, validate) {
  const e = {}
  for (const f of fields) {
    const x = v[f.key]
    if (f.type === 'checkbox') continue
    const label = f.label.replace(/ \*$/, '')
    if (f.required && String(x).trim() === '') e[f.key] = `${label} is required.`
    else if (f.type === 'number' && x !== '' && (Number.isNaN(Number(x)) || Number(x) < 0)) e[f.key] = 'Enter a valid amount.'
    else if (f.type === 'int' && x !== '' && !/^\d+$/.test(x)) e[f.key] = 'Use a whole number.'
  }
  if (Object.keys(e).length === 0 && validate) Object.assign(e, validate(toRow(fields, v)))
  return e
}
const human = (error) => (error.code === '23505' ? 'That value is already used. Change it and try again.' : error.message)

function Form({ cfg, initial, onClose, onSaved }) {
  const { fields, defaults = {}, beforeSave, validate, noun } = cfg
  const [v, setV] = useState(initial.id ? fromRow(fields, initial) : blank(fields, defaults))
  const [err, setErr] = useState({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const submit = async (e) => {
    e.preventDefault()
    const er = check(fields, v, validate)
    setErr(er)
    if (Object.keys(er).length) return
    setSaving(true)
    let row = toRow(fields, v)
    if (beforeSave) row = beforeSave(row)
    const { error } = initial.id ? await supabase.from(cfg.table).update(row).eq('id', initial.id) : await supabase.from(cfg.table).insert(row)
    setSaving(false)
    if (error) return setServerError(human(error))
    onSaved(initial.id ? 'Saved' : `${noun} added`)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} noValidate className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-lift sm:max-w-xl sm:rounded-card sm:p-7">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-2xl">{initial.id ? `Edit ${noun.toLowerCase()}` : `Add ${noun.toLowerCase()}`}</h2>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-brand-50" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {fields.map((f) => {
            const id = `f-${f.key}`
            const wide = f.wide || f.type === 'textarea' || f.type === 'checkbox'
            return (
              <div key={f.key} className={wide ? 'sm:col-span-2' : ''}>
                {f.type === 'checkbox' ? (
                  <label className="flex items-center gap-3 text-sm font-semibold text-ink"><input type="checkbox" className="h-5 w-5 accent-brand-600" checked={v[f.key]} onChange={set(f.key)} />{f.label}</label>
                ) : (
                  <>
                    <label className="field-label" htmlFor={id}>{f.label}</label>
                    {f.type === 'textarea' ? <textarea id={id} rows={f.rows || 4} className="field" value={v[f.key]} onChange={set(f.key)} />
                      : f.type === 'select' ? <select id={id} className="field" value={v[f.key]} onChange={set(f.key)}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
                      : <input id={id} className="field" inputMode={f.type === 'number' ? 'decimal' : f.type === 'int' ? 'numeric' : undefined} value={v[f.key]} onChange={set(f.key)} />}
                    {f.hint && <p className="mt-1 text-xs text-ink-faint">{f.hint}</p>}
                  </>
                )}
                {err[f.key] && <p className="field-error">{err[f.key]}</p>}
              </div>
            )
          })}
        </div>
        {err._ && <p className="field-error mt-3">{err._}</p>}
        {serverError && <p role="alert" className="field-error mt-4">{serverError}</p>}
        <div className="mt-6 flex gap-3">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving} className="flex-1">Save</Button>
        </div>
      </form>
    </div>
  )
}

export default function AdminCrud(cfg) {
  const { title, subtitle, table, order, searchKeys, summary, toggleKey, noun, emptyText } = cfg
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null)
  const [toast, setToast] = useState('')
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2500) }

  const load = async () => {
    setLoading(true)
    let query = supabase.from(table).select('*')
    order.forEach((o) => { query = query.order(o.column, { ascending: o.asc !== false }) })
    const { data, error: err } = await query
    if (err) setError(`Could not load. ${err.message}`)
    else { setItems(data); setError('') }
    setLoading(false)
  }
  useEffect(() => { load() }, []) // eslint-disable-line

  const toggle = async (r) => {
    const { error: err } = await supabase.from(table).update({ [toggleKey]: !r[toggleKey] }).eq('id', r.id)
    if (err) return flash('Could not update')
    setItems((l) => l.map((x) => (x.id === r.id ? { ...x, [toggleKey]: !r[toggleKey] } : x)))
  }
  const remove = async (r) => {
    if (!window.confirm(`Delete this ${noun.toLowerCase()}? This cannot be undone.`)) return
    const { error: err } = await supabase.from(table).delete().eq('id', r.id)
    if (err) return flash('Could not delete')
    setItems((l) => l.filter((x) => x.id !== r.id))
    flash('Deleted')
  }

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? items.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(s))) : items
  }, [items, q, searchKeys])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl sm:text-4xl lg:text-4xl">{title}</h1><p className="mt-1 text-sm text-ink-soft">{subtitle}</p></div>
        <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" aria-hidden /> Add {noun.toLowerCase()}</Button>
      </div>

      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
        <input className="field pl-12" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={`Search ${title}`} />
      </div>

      {error && <p role="alert" className="mt-6 rounded-control bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 grid gap-3 md:grid-cols-2">{[0, 1].map((i) => <div key={i} className="h-32 animate-pulse rounded-card bg-white" />)}</div>
      ) : shown.length === 0 ? (
        <p className="mt-10 rounded-card border border-dashed border-brand-300 bg-white p-8 text-center text-ink-soft">{items.length === 0 ? emptyText : 'Nothing matches your search.'}</p>
      ) : (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {shown.map((r) => {
            const s = summary(r)
            const hidden = toggleKey && !r[toggleKey]
            return (
              <div key={r.id} className={`rounded-card border border-surface-line bg-white p-4 ${hidden ? 'opacity-60' : ''}`}>
                <p className="font-semibold text-ink">{s.title}</p>
                {s.subtitle && <p className="text-sm text-ink-soft">{s.subtitle}</p>}
                {s.line && <p className="mt-1 line-clamp-2 text-sm text-ink-faint">{s.line}</p>}
                {hidden && <span className="badge mt-2 bg-surface-tint text-ink-soft">{s.hiddenLabel || 'Hidden'}</span>}
                <div className={`mt-3 grid gap-2 ${toggleKey ? 'grid-cols-3' : 'grid-cols-2'}`}>
                  <Button size="sm" variant="secondary" onClick={() => setEditing(r)}><Pencil className="h-4 w-4" aria-hidden />Edit</Button>
                  {toggleKey && <Button size="sm" variant="secondary" onClick={() => toggle(r)}>{r[toggleKey] ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}{r[toggleKey] ? (cfg.offLabel || 'Hide') : (cfg.onLabel || 'Show')}</Button>}
                  <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => remove(r)}><Trash2 className="h-4 w-4" aria-hidden />Delete</Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {editing && <Form cfg={cfg} initial={editing} onClose={() => setEditing(null)} onSaved={(m) => { setEditing(null); flash(m); load() }} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lift">{toast}</div>}
    </div>
  )
}
