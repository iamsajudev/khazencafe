"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CATEGORIES = [
  {
    id: 1,
    title: "Hot Coffee",
    items: "12 Items",
    image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "Cold Brew",
    items: "8 Items",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "Pastries",
    items: "15 Items",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 4,
    title: "Snacks",
    items: "20 Items",
    image: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=800&auto=format&fit=crop",
  },
];

export default function CategorySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // টাইটেল এবং কার্ডগুলোর জন্য স্ক্রল অ্যানিমেশন
      gsap.from(".category-header", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
        },
      });

      gsap.from(".category-card", {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".category-grid",
          start: "top 85%",
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#0a0a0a] py-24 px-4 md:px-8 overflow-hidden"
    >
      {/* ব্যাকগ্রাউন্ডে হালকা গোল্ডেন গ্লো */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[500px] h-[500px] bg-[#ce893b]/5 rounded-full blur-[120px]"
      />

      <div className="relative max-w-[1400px] mx-auto z-10">
        
        {/* সেকশন হেডার */}
        <div className="category-header flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-xl">
            <p className="text-[#ce893b] text-sm font-bold tracking-[0.2em] uppercase mb-3">
              Explore Our Menu
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
              Browse by <span className="text-[#ce893b] italic font-serif">Category</span>
            </h2>
          </div>
          <Link
            href="/menu"
            className="group flex items-center gap-2 text-white hover:text-[#ce893b] transition-colors pb-1 border-b border-transparent hover:border-[#ce893b]"
          >
            <span className="text-sm font-bold uppercase tracking-widest">View Full Menu</span>
            <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </Link>
        </div>

        {/* ক্যাটাগরি গ্রিড */}
        <div className="category-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((category) => (
            <Link
              href={`/menu?category=${category.title.toLowerCase()}`}
              key={category.id}
              className="category-card group relative h-[380px] overflow-hidden block"
            >
              {/* ইমেজ কন্টেইনার */}
              <div className="absolute inset-0 bg-gray-900">
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-80 group-hover:opacity-100"
                />
              </div>

              {/* ডার্ক গ্রেডিয়েন্ট ওভারলে */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-500 group-hover:opacity-80" />

              {/* গোল্ডেন বর্ডার (হোভার করলে ভেতরে আসবে) */}
              <div className="absolute inset-4 border border-white/20 group-hover:border-[#ce893b]/60 transition-colors duration-500 z-10" />

              {/* টেক্সট কন্টেন্ট */}
              <div className="absolute bottom-0 left-0 w-full p-8 flex justify-between items-end z-20">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1 group-hover:-translate-y-1 transition-transform duration-300">
                    {category.title}
                  </h3>
                  <p className="text-sm text-[#ce893b] font-medium opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    {category.items}
                  </p>
                </div>
                
                {/* ছোট গোলাকার অ্যারো বাটন */}
                <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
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