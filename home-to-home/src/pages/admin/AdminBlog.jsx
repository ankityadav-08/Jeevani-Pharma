import AdminCrud from './AdminCrud.jsx'
import { slugify } from '../../lib/format.js'

export default function AdminBlog() {
  return (
    <AdminCrud
      title="Health tips" subtitle="Articles on the Health Tips page. Helpful articles also help people find you on Google."
      noun="Article" table="blog_posts" order={[{ column: 'published_at', asc: false }]}
      searchKeys={['title', 'category', 'excerpt']} toggleKey="is_published" onLabel="Publish" offLabel="Unpublish"
      emptyText='No articles yet. Tap "Add article".'
      defaults={{ is_published: true }}
      fields={[
        { key: 'title', label: 'Title *', type: 'text', required: true, wide: true },
        { key: 'category', label: 'Category', type: 'text', hint: 'For example: Monsoon care' },
        { key: 'slug', label: 'Web address', type: 'text', hint: 'Leave empty to create it from the title.' },
        { key: 'excerpt', label: 'Short summary *', type: 'textarea', required: true, rows: 2 },
        { key: 'body', label: 'Article *', type: 'textarea', required: true, rows: 10, hint: 'Leave a blank line between paragraphs.' },
        { key: 'is_published', label: 'Published (visible on website)', type: 'checkbox' },
      ]}
      beforeSave={(r) => ({ ...r, slug: slugify(r.slug || r.title) })}
      summary={(r) => ({ title: r.title, subtitle: r.category, line: r.excerpt, hiddenLabel: 'Draft' })}
    />
  )
}
