import { Hero, MedicineSearch, Categories, FeaturedServices, WhyChoose, HowItWorks, LocalArea, HomeFaq, ContactSection } from '../components/home/sections.jsx'
import Seo from '../components/ui/Seo.jsx'

export default function Home() {
  return (
    <>
      <Seo />
      <Hero />
      <MedicineSearch />
      <Categories />
      <FeaturedServices />
      <WhyChoose />
      <HowItWorks />
      <LocalArea />
      <HomeFaq />
      <ContactSection />
    </>
  )
}
