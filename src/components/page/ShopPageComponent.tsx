"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Star, Plus, Heart, Eye, Search, SlidersHorizontal } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";

gsap.registerPlugin(useGSAP);

// শপের জন্য প্রোডাক্ট ডাটা
const ALL_PRODUCTS = [
  { id: 101, name: "Single Origin Beans", category: "Beans", description: "Ethically sourced from the highlands.", price: "$18.00", priceNum: 18.00, rating: "4.9", image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop", tag: "Best Seller" },
  { id: 102, name: "Handcrafted Syrups", category: "Syrups", description: "Small-batch, natural flavors.", price: "$12.00", priceNum: 12.00, rating: "4.7", image: "https://images.unsplash.com/photo-1596484552993-9d1fb20a9a2d?q=80&w=800&auto=format&fit=crop", tag: "New Arrival" },
  { id: 103, name: "Signature Mugs", category: "Merch", description: "Minimalist ceramic design.", price: "$25.00", priceNum: 25.00, rating: "4.8", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop", tag: "Limited Edition" },
  { id: 104, name: "Brewing Gear", category: "Equipment", description: "Tools for the perfect pour.", price: "$45.00", priceNum: 45.00, rating: "4.9", image: "https://images.unsplash.com/photo-1610889556528-9a770e32642f?q=80&w=800&auto=format&fit=crop", tag: "Pro Choice" },
  { id: 105, name: "Espresso Blend", category: "Beans", description: "Dark roast with chocolate notes.", price: "$16.00", priceNum: 16.00, rating: "4.8", image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop", tag: "Popular" },
  { id: 106, name: "Ceramic Pour-Over", category: "Equipment", description: "Classic V60 style dripper.", price: "$28.00", priceNum: 28.00, rating: "4.9", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop", tag: "Essential" },
  { id: 107, name: "Vanilla Syrup", category: "Syrups", description: "Madagascar vanilla bean.", price: "$10.00", priceNum: 10.00, rating: "4.6", image: "https://images.unsplash.com/photo-1596484552993-9d1fb20a9a2d?q=80&w=800&auto=format&fit=crop", tag: "Classic" },
  { id: 108, name: "Travel Tumbler", category: "Merch", description: "Insulated stainless steel.", price: "$35.00", priceNum: 35.00, rating: "4.7", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop", tag: "Travel" },
];

const CATEGORIES = ["All", "Beans", "Equipment", "Merch", "Syrups"];

export default function ShopPageComponent() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);

  const { addToCart, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();
  const { openQuickView } = useQuickViewStore();

  const filteredProducts = useMemo(() => {
    return ALL_PRODUCTS.filter((item) => {
      const matchesCategory = activeCategory === "All" || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  useGSAP(() => {
    gsap.fromTo(
      ".shop-card",
      { y: 30, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.05, ease: "power3.out", clearProps: "all" }
    );
  }, { dependencies: [activeCategory, searchQuery], scope: gridRef });

  const isInWishlist = (id: number) => wishlistItems.some((item) => item.id === id);

  return (
    <div className="min-h-screen bg-[#0a0a0a] pb-24">
      <PageHeader
        title="Shop Collection"
        subtitle="Bring the Khazen Cafe experience home with our premium beans, gear, and merchandise."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        bgImage="https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=1920&auto=format&fit=crop"
      />

      <div className="max-w-[1400px] mx-auto px-4 md:px-8 mt-12">
        {/* ফিল্টার এবং সার্চ */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-12 bg-[#121212] p-4 rounded-2xl border border-white/5">
          <div className="flex flex-wrap justify-center gap-2 w-full lg:w-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
                  activeCategory === cat
                    ? "bg-[#c8a951] text-black shadow-lg"
                    : "text-stone-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#c8a951] transition-colors"
            />
          </div>
        </div>

        {/* প্রোডাক্ট গ্রিড */}
        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((item) => (
            <div
              key={item.id}
              className="shop-card group relative bg-[#121212] border border-white/10 rounded-2xl overflow-hidden hover:border-[#c8a951]/50 transition-colors duration-500 flex flex-col"
            >
              <div className="relative h-64 overflow-hidden">
                <Link href={`/product/${item.id}`} className="block w-full h-full">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                </Link>
                
                <div className="absolute top-4 left-4 bg-[#c8a951] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg z-10">
                  {item.tag}
                </div>

                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/10 z-10">
                  <Star size={12} className="text-[#c8a951] fill-[#c8a951]" />
                  {item.rating}
                </div>

                <div className="absolute top-14 right-4 flex flex-col gap-2 z-20">
                  <button
                    onClick={() => {
                      if (isInWishlist(item.id)) removeFromWishlist(item.id);
                      else addToWishlist({ ...item, inStock: true });
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 ${
                      isInWishlist(item.id) ? "bg-[#c8a951] text-black" : "bg-white text-black hover:bg-[#c8a951]"
                    }`}
                  >
                    <Heart size={16} fill={isInWishlist(item.id) ? "currentColor" : "none"} />
                  </button>
                  <button
                    onClick={() => openQuickView(item)}
                    className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#c8a951] flex items-center justify-center transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  >
                    <Eye size={16} />
                  </button>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#c8a951] transition-colors">
                  <Link href={`/product/${item.id}`}>{item.name}</Link>
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed mb-4 flex-grow line-clamp-2">
                  {item.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                  <span className="text-xl font-black text-white">{item.price}</span>
                  <button
                    onClick={() => {
                      addToCart({ id: item.id, name: item.name, price: item.priceNum, image: item.image });
                      openCart();
                    }}
                    className="w-10 h-10 rounded-lg bg-[#c8a951]/10 text-[#c8a951] hover:bg-[#c8a951] hover:text-black flex items-center justify-center transition-all duration-300"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}