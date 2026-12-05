export default function SectionHeading({ title, text, center = false }) {
  return (
    <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <h2>{title}</h2>
      {text && <p className="mt-3 text-ink-soft">{text}</p>}
    </div>
  )
}
