import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import Container from './Container.jsx'

export default function PageHeader({ title, text }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-mist to-white">
      <div aria-hidden className="absolute -right-10 -top-6 hidden h-72 w-52 rounded-t-full border-2 border-brand-200 sm:block" />
      <div aria-hidden className="absolute right-28 top-8 hidden h-56 w-36 rounded-t-full bg-brand-100/70 sm:block" />
      <div aria-hidden className="absolute right-12 top-40 hidden h-10 w-10 rounded-full bg-mint-200 sm:block" />
      <Container className="relative py-14 sm:py-20">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-ink-faint">
          <Link to="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="h-4 w-4" aria-hidden />
          <span className="max-w-[16rem] truncate text-ink-soft">{title}</span>
        </nav>
        <h1 className="mt-4 max-w-3xl text-4xl sm:text-5xl lg:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg text-ink-soft">{text}</p>}
      </Container>
    </section>
  )
}
