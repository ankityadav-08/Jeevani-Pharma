import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import RequireAdmin from './components/auth/RequireAdmin.jsx'
import Home from './pages/Home.jsx'
import Medicines from './pages/Medicines.jsx'
import Services from './pages/Services.jsx'
import Book from './pages/Book.jsx'
import About from './pages/About.jsx'
import Faq from './pages/Faq.jsx'
import Blog from './pages/Blog.jsx'
import BlogPost from './pages/BlogPost.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'

// The admin area is loaded only when needed, so the public site stays light on phones.
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings.jsx'))
const AdminMedicines = lazy(() => import('./pages/admin/AdminMedicines.jsx'))
const AdminServices = lazy(() => import('./pages/admin/AdminServices.jsx'))
const AdminFaqs = lazy(() => import('./pages/admin/AdminFaqs.jsx'))
const AdminBlog = lazy(() => import('./pages/admin/AdminBlog.jsx'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings.jsx'))

const Loading = () => (
  <div className="grid min-h-[40vh] place-items-center">
    <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" aria-label="Loading" />
  </div>
)

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<AdminBookings />} />
          <Route path="medicines" element={<AdminMedicines />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="faqs" element={<AdminFaqs />} />
          <Route path="blog" element={<AdminBlog />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="medicines" element={<Medicines />} />
          <Route path="services" element={<Services />} />
          <Route path="book" element={<Book />} />
          <Route path="about" element={<About />} />
          <Route path="faq" element={<Faq />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
