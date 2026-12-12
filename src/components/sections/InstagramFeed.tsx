"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Instagram } from "lucide-react";

const INSTA_IMAGES = [
  "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&auto=format&fit=crop",
];

export default function InstagramFeed() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const marqueeTween = useRef<gsap.core.Tween | null>(null);

  useGSAP(() => {
    // ইনফিনিটি স্লাইডিং অ্যানিমেশন
    // আমরা 2 বার ছবিগুলো রেন্ডার করবো, যাতে একবার শেষ হলে কোনো গ্যাপ না পরে
    marqueeTween.current = gsap.to(marqueeRef.current, {
      xPercent: -50, // অর্ধেকের পর আবার শুরু হবে
      repeat: -1, // ইনফিনিটি লুপ
      duration: 35, // কত ধীরে চলবে (বেশি সংখ্যা মানে আরও ধীর)
      ease: "none", // কোনো স্পিড আপ বা ডাউন হবে না, একদম লিনিয়ার চলবে
    });
  }, { scope: sectionRef });

  // মাউস নিলে স্লাইডিং থেমে যাবে, মাউস সরালে আবার শুরু হবে
  const handleMouseEnter = () => {
    marqueeTween.current?.pause();
  };

  const handleMouseLeave = () => {
    marqueeTween.current?.play();
  };

  return (
    <section ref={sectionRef} className="bg-[#0a0a0a] py-16 border-t border-white/5 overflow-hidden">
      <div className="text-center mb-10 px-4">
        <p className="text-[#c8a951] text-xs font-bold tracking-[0.2em] uppercase mb-2">
          @khazencafe
        </p>
        <h2 className="text-3xl md:text-4xl font-black text-white">Follow Our Journey</h2>
      </div>
      
      {/* মার্কি কন্টেইনার */}
      <div 
        className="relative w-full overflow-hidden"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* বাম এবং ডান দিকের গ্রেডিয়েন্ট (যাতে ছবিগুলো সুন্দরভাবে মিশে যায়) */}
        <div className="absolute top-0 left-0 w-24 h-full bg-gradient-to-r from-[#0a0a0a] to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-[#0a0a0a] to-transparent z-10 pointer-events-none" />

        {/* চলমান ছবির ট্র্যাক */}
        <div ref={marqueeRef} className="flex w-max">
          {/* প্রথম সেট ছবি */}
          {INSTA_IMAGES.map((img, idx) => (
            <a
              key={`first-${idx}`}
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="group relative w-[200px] h-[200px] md:w-[280px] md:h-[280px] shrink-0 overflow-hidden border border-white/5"
            >
              <img 
                src={img} 
                alt="Instagram" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <Instagram size={32} className="text-[#c8a951]" />
              </div>
            </a>
          ))}
          
          {/* দ্বিতীয় সেট ছবি (লুপ তৈরি করার জন্য) */}
          {INSTA_IMAGES.map((img, idx) => (
            <a
              key={`second-${idx}`}
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="group relative w-[200px] h-[200px] md:w-[280px] md:h-[280px] shrink-0 overflow-hidden border border-white/5"
            >
              <img 
                src={img} 
                alt="Instagram" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <Instagram size={32} className="text-[#c8a951]" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}