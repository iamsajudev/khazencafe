"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SHOWCASES = [
  {
    id: 1,
    title: "Signature Blends",
    subtitle: "Roasted to Perfection",
    description: "Explore our exclusive range of single-origin beans and signature house blends, crafted for the true coffee connoisseur.",
    image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=1000&auto=format&fit=crop",
    link: "/shop/blends",
    tag: "Beans & Grounds"
  },
  {
    id: 2,
    title: "Artisan Bakery",
    subtitle: "Baked Fresh Daily",
    description: "From flaky croissants to rich chocolate tarts, our pastries are handcrafted every morning using premium ingredients.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1000&auto=format&fit=crop",
    link: "/shop/bakery",
    tag: "Pastries & Bakes"
  },
];

export default function ProductShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".showcase-card", {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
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
      className="relative bg-[#0a0a0a] py-24 px-4 md:px-8 overflow-hidden border-t border-white/5"
    >
      <div className="relative max-w-[1400px] mx-auto z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {SHOWCASES.map((item) => (
            <Link
              href={item.link}
              key={item.id}
              className="showcase-card group relative h-[450px] lg:h-[500px] rounded-3xl overflow-hidden flex flex-col justify-end p-8 md:p-10 border border-white/10 hover:border-[#ce893b]/50 transition-colors duration-500"
            >
              {/* ব্যাকগ্রাউন্ড ইমেজ (জুম ইফেক্টসহ) */}
              <div className="absolute inset-0 w-full h-full overflow-hidden bg-gray-900">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110 opacity-70 group-hover:opacity-90"
                />
                {/* ডার্ক গ্রেডিয়েন্ট (টেক্সট পড়ার জন্য) */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent" />
              </div>

              {/* ট্যাগ */}
              <div className="absolute top-8 left-8 bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider z-20">
                {item.tag}
              </div>

              {/* টেক্সট কন্টেন্ট */}
              <div className="relative z-20 w-full flex items-end justify-between">
                <div className="max-w-[80%]">
                  <p className="text-[#ce893b] text-sm font-bold tracking-widest uppercase mb-2">
                    {item.subtitle}
                  </p>
                  <h3 className="text-3xl md:text-4xl font-black text-white mb-3 group-hover:text-[#ce893b] transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="text-stone-300 text-sm md:text-base leading-relaxed opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    {item.description}
                  </p>
                </div>

                {/* গোল্ডেন অ্যারো বাটন */}
                <div className="w-14 h-14 rounded-full bg-[#ce893b] text-black flex items-center justify-center shrink-0 opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500">
                  <ArrowUpRight size={24} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}