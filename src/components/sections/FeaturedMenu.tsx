"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Plus, Star, ArrowRight, Heart, Eye } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MENU_ITEMS = [
  {
    id: 1,
    name: "Caramel Macchiato",
    description: "Espresso with steamed milk, vanilla syrup, and caramel drizzle.",
    price: "$4.50",
    priceNum: 4.50,
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=800&auto=format&fit=crop",
    tag: "Popular",
  },
  {
    id: 2,
    name: "Artisan Croissant",
    description: "Flaky, buttery pastry baked fresh every morning.",
    price: "$3.20",
    priceNum: 3.20,
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1549903072-7e6e0bedb7fb?q=80&w=800&auto=format&fit=crop",
    tag: "Fresh",
  },
  {
    id: 3,
    name: "Iced Matcha Latte",
    description: "Premium matcha whisked with cold milk and a touch of honey.",
    price: "$5.00",
    priceNum: 5.00,
    rating: "4.7",
    image: "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?q=80&w=800&auto=format&fit=crop",
    tag: "Vegan",
  },
  {
    id: 4,
    name: "Classic Cold Brew",
    description: "Steeped for 18 hours for a smooth, rich, and bold flavor.",
    price: "$4.00",
    priceNum: 4.00,
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=800&auto=format&fit=crop",
    tag: "Best Seller",
  },
];

export default function FeaturedMenu() {
  const sectionRef = useRef<HTMLElement>(null);

  const { addToCart, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();
  const { openQuickView } = useQuickViewStore();

  useGSAP(
    () => {
      gsap.from(".menu-header", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
        },
      });

      gsap.from(".menu-card", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".menu-grid",
          start: "top 85%",
        },
      });
    },
    { scope: sectionRef }
  );

  const isInWishlist = (id: number) => wishlistItems.some((item) => item.id === id);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#0a0a0a] py-24 px-4 md:px-8 overflow-hidden"
    >
      <div className="relative max-w-[1400px] mx-auto z-10">
        <div className="menu-header flex flex-col items-center text-center mb-16">
          <p className="text-[#ce893b] text-sm font-bold tracking-[0.2em] uppercase mb-3">
            Handpicked For You
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            Featured <span className="text-[#ce893b] italic font-serif">Menu</span>
          </h2>
          <p className="mt-4 text-stone-400 max-w-2xl text-sm md:text-base font-light">
            Discover our most loved coffee blends and freshly baked pastries, crafted to perfection by our expert baristas.
          </p>
        </div>

        <div className="menu-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MENU_ITEMS.map((item) => (
            <Link
              href={`/product/${item.id}`}
              key={item.id}
              className="menu-card group relative bg-[#121212] border border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b]/50 transition-colors duration-500 flex flex-col cursor-pointer"
            >
              <div className="relative h-60 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />

                <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg z-10">
                  {item.tag}
                </div>

                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/10 z-10">
                  <Star size={12} className="text-[#ce893b] fill-[#ce893b]" />
                  {item.rating}
                </div>

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-20">
                  {/* Wishlist বাটন: preventDefault() যাতে লিংক কাজ না করে */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (isInWishlist(item.id)) {
                        removeFromWishlist(item.id);
                      } else {
                        addToWishlist({
                          id: item.id,
                          name: item.name,
                          category: item.tag,
                          price: item.price,
                          image: item.image,
                          inStock: true,
                        });
                      }
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isInWishlist(item.id)
                        ? "bg-[#ce893b] text-black"
                        : "bg-white text-black hover:bg-[#ce893b]"
                      }`}
                    title="Add to Wishlist"
                  >
                    <Heart size={18} fill={isInWishlist(item.id) ? "currentColor" : "none"} />
                  </button>

                  {/* Quick View বাটন: preventDefault() যাতে লিংক কাজ না করে */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openQuickView(item);
                    }}
                    className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#ce893b] flex items-center justify-center transition-colors"
                    title="Quick View"
                  >
                    <Eye size={18} />
                  </button>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#ce893b] transition-colors">
                  {item.name}
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-2">
                  {item.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                  <span className="text-2xl font-black text-white">
                    {item.price}
                  </span>

                  {/* Add to Cart বাটন: preventDefault() যাতে লিংক কাজ না করে */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      addToCart({
                        id: item.id,
                        name: item.name,
                        price: item.priceNum,
                        image: item.image,
                      });
                      openCart();
                    }}
                    className="group/btn relative inline-flex items-center justify-center gap-2 px-4 py-2 bg-transparent border border-[#ce893b] text-[#ce893b] text-xs font-bold uppercase tracking-wider overflow-hidden transition-colors duration-300 hover:text-black cursor-pointer rounded-lg"
                  >
                    <span className="absolute inset-0 bg-[#ce893b] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-300 ease-out"></span>
                    <span className="relative z-10 flex items-center gap-1.5">
                      Add <Plus size={14} />
                    </span>
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link
            href="/menu"
            className="group inline-flex items-center gap-3 px-8 py-4 border border-white/20 text-white text-sm font-bold uppercase tracking-widest hover:border-[#ce893b] hover:text-[#ce893b] transition-all duration-300"
          >
            Explore Full Menu
            <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}