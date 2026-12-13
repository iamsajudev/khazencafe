"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CATEGORIES = [
  {
    id: 1,
    title: "Espresso Bar",
    items: "12 Blends",
    image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=1000&auto=format&fit=crop",
    span: "md:col-span-2 md:row-span-2", // বড় কার্ড
  },
  {
    id: 2,
    title: "Cold Brews",
    items: "8 Blends",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=800&auto=format&fit=crop",
    span: "md:col-span-2 md:row-span-1",
  },
  {
    id: 3,
    title: "Artisan Pastries",
    items: "15 Items",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop",
    span: "md:col-span-1 md:row-span-1",
  },
  {
    id: 4,
    title: "Matcha & Tea",
    items: "6 Selections",
    image: "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?q=80&w=800&auto=format&fit=crop",
    span: "md:col-span-1 md:row-span-1",
  },
];

export default function CategoryProduct() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".mosaic-item", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#0a0a0a] py-24 px-4 md:px-8 border-t border-white/5 overflow-hidden"
    >
      <div className="max-w-[1300px] mx-auto z-10 relative">
        
        {/* হেডার */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <p className="text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Curated Selection
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
              Shop By <span className="text-[#ce893b] italic font-serif">Category</span>
            </h2>
          </div>
          <Link 
            href="/shop" 
            className="group flex items-center gap-2 text-white hover:text-[#ce893b] transition-colors pb-1 border-b border-transparent hover:border-[#ce893b]"
          >
            <span className="text-sm font-bold uppercase tracking-widest">View All Products</span>
            <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </Link>
        </div>

        {/* Bento Grid (মোজাইক লেআউট) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 auto-rows-[250px] md:auto-rows-[300px]">
          {CATEGORIES.map((cat) => (
            <Link
              href={`/shop?category=${cat.title.toLowerCase().replace(/\s+/g, '-')}`}
              key={cat.id}
              className={`mosaic-item group relative overflow-hidden rounded-2xl border border-white/10 ${cat.span}`}
            >
              {/* ইমেজ */}
              <img
                src={cat.image}
                alt={cat.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
              />
              
              {/* ডার্ক ওভারলে */}
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-500" />
              
              {/* গোল্ডেন হোভার বর্ডার */}
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#ce893b]/50 transition-colors duration-500 rounded-2xl z-20" />

              {/* টেক্সট কন্টেন্ট */}
              <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end z-10">
                <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <p className="text-[#ce893b] text-xs font-bold tracking-widest uppercase mb-1">
                    {cat.items}
                  </p>
                  <h3 className="text-2xl md:text-3xl font-black text-white">
                    {cat.title}
                  </h3>
                </div>
                
                {/* অ্যারো বাটন */}
                <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500">
                  <ArrowUpRight size={18} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}