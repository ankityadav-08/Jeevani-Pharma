import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import Seo from '../components/ui/Seo.jsx'

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <Seo title="Page not found" noindex />
      <h1 className="text-5xl sm:text-5xl lg:text-5xl">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-ink-soft">The page you are looking for does not exist or has moved.</p>
      <div className="mt-8 flex justify-center gap-3"><Button to="/">Go home</Button><Button to="/medicines" variant="secondary">Check medicines</Button></div>
    </Container>
  )
}
