import AdminCrud from './AdminCrud.jsx'

export default function AdminFaqs() {
  return (
    <AdminCrud
      title="Frequently asked questions" subtitle="Shown on the FAQ page and the home page."
      noun="Question" table="faqs" order={[{ column: 'sort_order' }, { column: 'created_at' }]}
      searchKeys={['question', 'answer']} toggleKey="is_active" emptyText='No questions yet. Tap "Add question".'
      defaults={{ is_active: true, sort_order: 0 }}
      fields={[
        { key: 'question', label: 'Question *', type: 'text', required: true, wide: true },
        { key: 'answer', label: 'Answer *', type: 'textarea', required: true, rows: 5 },
        { key: 'sort_order', label: 'Order on page', type: 'int', zero: true, hint: 'Smaller numbers show first.' },
        { key: 'is_active', label: 'Show on website', type: 'checkbox' },
      ]}
      summary={(r) => ({ title: r.question, line: r.answer })}
    />
  )
}
