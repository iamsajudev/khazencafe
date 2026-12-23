"use client";

import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Quote, Star, ChevronLeft, ChevronRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TESTIMONIALS = [
  {
    id: 1,
    name: "Sarah Jenkins",
    role: "Coffee Enthusiast",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
    review:
      "The best espresso I've had in years. The atmosphere is incredibly cozy, and the baristas really know their craft. Khazen Cafe is my new favorite spot!",
    rating: 5,
  },
  {
    id: 2,
    name: "David Chen",
    role: "Pastry Lover",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
    review:
      "Their croissants are absolute perfection—flaky, buttery, and baked fresh. You can taste the quality in every single bite. Highly recommended!",
    rating: 5,
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    role: "Local Artist",
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop",
    review:
      "I come here every morning to work on my art. The lighting is beautiful, the WiFi is fast, and the matcha latte is out of this world.",
    rating: 5,
  },
];

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // অটো-স্লাইড (৬ সেকেন্ড পর পর)
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // স্লাইড চেঞ্জের অ্যানিমেশন
  useGSAP(
    () => {
      gsap.fromTo(
        ".testimonial-content",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { dependencies: [activeIndex], scope: sectionRef }
  );

  // সেকশন এন্ট্রি অ্যানিমেশন
  useGSAP(
    () => {
      if (!sectionRef.current) return;
      gsap.fromTo(
        ".testimonial-wrapper",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  const nextSlide = () =>
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  const prevSlide = () =>
    setActiveIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );

  const current = TESTIMONIALS[activeIndex];

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white py-24 px-4 md:px-8 border-t border-stone-200/80 dark:border-white/5 overflow-hidden transition-colors duration-300"
    >
      {/* ব্যাকগ্রাউন্ড গোল্ডেন গ্লো */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ce893b]/10 dark:bg-[#ce893b]/5 rounded-full blur-[120px]"
      />

      <div className="max-w-[1000px] mx-auto z-10 relative">
        {/* সেকশন টাইটেল */}
        <div className="text-center mb-16">
          <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
            What Our Customers Say
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight">
            Customer{" "}
            <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
              Stories
            </span>
          </h2>
        </div>

        {/* মেইন স্লাইডার কার্ড */}
        <div className="testimonial-wrapper relative bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-[40px] p-8 md:p-14 shadow-lg dark:shadow-2xl transition-colors duration-300">
          {/* বড় কোটেশন চিহ্ন */}
          <Quote
            aria-hidden="true"
            size={80}
            className="pointer-events-none absolute top-8 left-8 text-stone-900/[0.04] dark:text-white/[0.03] rotate-180"
          />

          <div className="testimonial-content relative z-10 flex flex-col items-center text-center">
            {/* তারকা রেটিং */}
            <div className="flex items-center gap-1 mb-6">
              {[...Array(current.rating)].map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  className="fill-[#ce893b] text-[#ce893b]"
                />
              ))}
            </div>

            {/* রিভিউ টেক্সট */}
            <p className="text-xl md:text-3xl text-stone-800 dark:text-stone-200 leading-relaxed font-normal dark:font-light mb-10 max-w-3xl">
              &ldquo;{current.review}&rdquo;
            </p>

            {/* কাস্টমার ইনফো */}
            <div className="flex flex-col items-center">
              <OptimizedImage
                fill={false}
                width={64}
                height={64}
                sizes="64px"
                src={current.image}
                alt={current.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#ce893b]/50 dark:border-[#ce893b]/30 mb-4"
              />
              <h4 className="text-stone-900 dark:text-white font-bold text-lg">
                {current.name}
              </h4>
              <p className="text-[#b87328] dark:text-[#ce893b] text-sm font-medium">
                {current.role}
              </p>
            </div>
          </div>

          {/* নেভিগেশন বাটন (বাম ও ডান) */}
          <button
            type="button"
            data-no-loader
            onClick={prevSlide}
            aria-label="Previous testimonial"
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-stone-100 dark:bg-white/5 border border-stone-300 dark:border-white/10 flex items-center justify-center text-stone-800 dark:text-white hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-all z-20 cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            data-no-loader
            onClick={nextSlide}
            aria-label="Next testimonial"
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-stone-100 dark:bg-white/5 border border-stone-300 dark:border-white/10 flex items-center justify-center text-stone-800 dark:text-white hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-all z-20 cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* নিচে ডট ইন্ডিকেটর */}
        <div className="flex justify-center gap-3 mt-8">
          {TESTIMONIALS.map((_, index) => (
            <button
              key={index}
              type="button"
              data-no-loader
              onClick={() => setActiveIndex(index)}
              aria-label={`Go to testimonial ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${activeIndex === index
                  ? "w-8 bg-[#ce893b]"
                  : "w-2 bg-stone-300 hover:bg-stone-500 dark:bg-white/20 dark:hover:bg-white/40"
                }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}