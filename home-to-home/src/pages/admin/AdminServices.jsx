import AdminCrud from './AdminCrud.jsx'
import { SERVICE_CATEGORIES } from '../../config/defaults.js'
import { money } from '../../lib/format.js'

export default function AdminServices() {
  return (
    <AdminCrud
      title="Home healthcare services" subtitle="These appear on the Services page and in the booking form. Leave the price empty to show 'Call for price'."
      noun="Service" table="services" order={[{ column: 'sort_order' }, { column: 'name' }]}
      searchKeys={['name', 'category', 'description']} toggleKey="is_active" emptyText='No services yet. Tap "Add service".'
      defaults={{ category: SERVICE_CATEGORIES[0], is_active: true, sort_order: 0 }}
      fields={[
        { key: 'name', label: 'Service name *', type: 'text', required: true, wide: true },
        { key: 'category', label: 'Category *', type: 'select', options: SERVICE_CATEGORIES, required: true },
        { key: 'sort_order', label: 'Order on page', type: 'int', zero: true, hint: 'Smaller numbers show first.' },
        { key: 'mrp', label: 'Original price ₹ (optional)', type: 'number', hint: 'Fill only if you give a discount.' },
        { key: 'price', label: 'Price ₹', type: 'number', hint: 'Empty = "Call for price".' },
        { key: 'description', label: 'Short description', type: 'textarea', rows: 3 },
        { key: 'is_active', label: 'Show on website', type: 'checkbox' },
      ]}
      validate={(r) => (r.mrp != null && r.price == null ? { price: 'Enter the price when you set an original price.' } : r.mrp != null && r.price > r.mrp ? { price: 'Price cannot be higher than the original price.' } : {})}
      summary={(r) => ({ title: r.name, subtitle: `${r.category} · ${r.price == null ? 'Call for price' : money(r.price)}`, line: r.description })}
    />
  )
}
