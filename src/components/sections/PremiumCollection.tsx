"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, Heart, Eye, Plus } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PREMIUM_ITEMS = [
  {
    id: 1,
    title: "Single Origin Beans",
    desc: "Ethically sourced from the highlands.",
    image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop",
    tag: "Best Seller",
    price: "$18.00",
    priceNum: 18.00,
    rating: "4.9",
  },
  {
    id: 2,
    title: "Handcrafted Syrups",
    desc: "Small-batch, natural flavors.",
    image: "https://images.unsplash.com/photo-1596484552993-9d1fb20a9a2d?q=80&w=800&auto=format&fit=crop",
    tag: "New Arrival",
    price: "$12.00",
    priceNum: 12.00,
    rating: "4.7",
  },
  {
    id: 3,
    title: "Signature Mugs",
    desc: "Minimalist ceramic design.",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop",
    tag: "Limited Edition",
    price: "$25.00",
    priceNum: 25.00,
    rating: "4.8",
  },
  {
    id: 4,
    title: "Brewing Gear",
    desc: "Tools for the perfect pour.",
    image: "https://images.unsplash.com/photo-1610889556528-9a770e32642f?q=80&w=800&auto=format&fit=crop",
    tag: "Pro Choice",
    price: "$45.00",
    priceNum: 45.00,
    rating: "4.9",
  },
];

export default function PremiumCollection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { addToCart, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();
  const { openQuickView } = useQuickViewStore();

  useGSAP(
    () => {
      gsap.from(".premium-card", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
        },
      });
    },
    { scope: sectionRef }
  );

  const isInWishlist = (id: number) => wishlistItems.some((item) => item.id === id);

  const getQuickViewData = (item: any) => ({
    id: item.id,
    name: item.title,
    description: item.desc,
    price: item.price,
    priceNum: item.priceNum,
    rating: item.rating,
    image: item.image,
    tag: item.tag,
  });

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#121212] py-24 px-4 md:px-8 border-t border-white/5 overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto z-10 relative">
        
        {/* হেডার */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <p className="text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Curated For You
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
              Premium <span className="text-[#ce893b] italic font-serif">Collection</span>
            </h2>
          </div>
          
          {/* স্লাইডার নেভিগেশন বাটন */}
          <div className="flex items-center gap-3">
            <button className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-all">
              <ArrowRight size={20} className="rotate-180" />
            </button>
            <button className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-all">
              <ArrowRight size={20} />
            </button>
          </div>
        </div>

        {/* প্রোডাক্ট গ্রিড */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PREMIUM_ITEMS.map((item) => (
            <div
              key={item.id}
              className="premium-card group relative h-[400px] rounded-3xl overflow-hidden flex flex-col justify-end p-6 border border-white/10"
            >
              {/* ইমেজ */}
              <img
                src={item.image}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
              />
              
              {/* ডার্ক গ্রেডিয়েন্ট */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />

              {/* ট্যাগ */}
              <div className="absolute top-5 left-5 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider z-10">
                {item.tag}
              </div>

              {/* নতুন পজিশন: ডান দিকের উপরে Heart এবং Quick View */}
              <div className="absolute top-5 right-5 flex flex-col gap-2 z-20">
                <button
                  onClick={() => {
                    if (isInWishlist(item.id)) {
                      removeFromWishlist(item.id);
                    } else {
                      addToWishlist({
                        id: item.id,
                        name: item.title,
                        category: item.tag,
                        price: item.price,
                        image: item.image,
                        inStock: true,
                      });
                    }
                  }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 ${
                    isInWishlist(item.id)
                      ? "bg-[#ce893b] text-black"
                      : "bg-white text-black hover:bg-[#ce893b]"
                  }`}
                  title="Add to Wishlist"
                >
                  <Heart size={16} fill={isInWishlist(item.id) ? "currentColor" : "none"} />
                </button>
                
                <button
                  onClick={() => openQuickView(getQuickViewData(item))}
                  className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#ce893b] flex items-center justify-center transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  title="Quick View"
                >
                  <Eye size={16} />
                </button>
              </div>

              {/* টেক্সট কন্টেন্ট */}
              <div className="relative z-10 w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-bold text-white group-hover:text-[#ce893b] transition-colors">
                    {item.title}
                  </h3>
                  <span className="text-lg font-black text-[#ce893b]">{item.price}</span>
                </div>
                
                <p className="text-sm text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 mb-4 line-clamp-2">
                  {item.desc}
                </p>
                
                <div className="flex items-center justify-between border-t border-white/20 pt-4">
                  <button 
                    onClick={() => {
                      addToCart({
                        id: item.id,
                        name: item.title,
                        price: item.priceNum,
                        image: item.image,
                      });
                      openCart();
                    }}
                    className="flex items-center gap-2 text-white text-sm font-bold uppercase tracking-widest hover:text-[#ce893b] transition-colors cursor-pointer"
                  >
                    Add to Cart <Plus size={16} />
                  </button>
                  
                  <Link 
                    href={`/shop/${item.id}`}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-[#ce893b] group-hover:text-black transition-colors"
                  >
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}