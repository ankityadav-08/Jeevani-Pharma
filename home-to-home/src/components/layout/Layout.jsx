import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import EmergencyBanner from './EmergencyBanner.jsx'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import MobileActionBar from './MobileActionBar.jsx'
import { useSite } from '../../context/SiteContext.jsx'

export default function Layout() {
  const { site } = useSite()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      {site.announcement && <div className="bg-brand-700 px-4 py-2 text-center text-sm font-semibold text-white">{site.announcement}</div>}
      <EmergencyBanner />
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <MobileActionBar />
    </div>
  )
}
