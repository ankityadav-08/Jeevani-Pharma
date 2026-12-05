import { Link } from 'react-router-dom'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 ' +
  'disabled:cursor-not-allowed disabled:opacity-60'

const variants = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 hover:shadow-card',
  secondary: 'border border-brand-200 bg-white text-brand-700 hover:border-brand-400 hover:bg-brand-50',
  soft: 'bg-mint-100 text-mint-700 hover:bg-mint-200',
  ghost: 'text-brand-700 hover:bg-brand-50',
}
const sizes = { sm: 'px-4 py-2 text-sm', md: 'px-6 py-3', lg: 'px-8 py-3.5 text-lg' }

export default function Button({
  to, href, variant = 'primary', size = 'md', loading = false, className = '', children, ...rest
}) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>
  return (
    <button className={cls} disabled={loading || rest.disabled} {...rest}>
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  )
}
