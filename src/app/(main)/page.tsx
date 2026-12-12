import CallToAction from "@/components/sections/CallToAction";
import CategoryProduct from "@/components/sections/CategoryProduct";
import CategorySection from "@/components/sections/CategorySection";
import FeaturedMenu from "@/components/sections/FeaturedMenu";
import Hero from "@/components/sections/Hero";
import LatestBlog from "@/components/sections/LatestBlog";
import PremiumCollection from "@/components/sections/PremiumCollection";
import ProductShowcase from "@/components/sections/ProductShowcase";
import Testimonials from "@/components/sections/Testimonials";
import InstagramFeed from "@/components/sections/InstagramFeed";
import Reservation from "@/components/sections/Reservation";
import MenuSection from "@/components/sections/MenuSection";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <CategorySection />
      <FeaturedMenu />
      <ProductShowcase />
      <CallToAction />
      <MenuSection />
      <CategoryProduct />
      <PremiumCollection />
      <Testimonials />
      <LatestBlog />
      <InstagramFeed />
      <Reservation  />
    </main>
  );
}