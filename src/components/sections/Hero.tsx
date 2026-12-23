"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Instagram, Facebook, MessageCircle, ArrowRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(useGSAP);

interface SlideItem {
  id: number;
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  image: string;
  tag: string;
  ctaText: string;
  ctaHref: string;
}

const SLIDES: SlideItem[] = [
  {
    id: 1,
    eyebrow: "Yes!",
    headingLine1: "we are",
    headingLine2: "open!",
    description:
      "Freshly roasted single-origin coffee, warm sourdough pastries, and calm corners crafted every single morning.",
    image:
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1920&auto=format&fit=crop",
    tag: "#FRESHROASTDAILY",
    ctaText: "Start now",
    ctaHref: "#menu",
  },
  {
    id: 2,
    eyebrow: "Crafted",
    headingLine1: "slow",
    headingLine2: "mornings.",
    description:
      "Precision hand-pours and velvety micro-foam lattes paired with unhurried conversation and rich aroma.",
    image:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1920&auto=format&fit=crop",
    tag: "#COZYCAFEEXPERIENCE",
    ctaText: "Explore menu",
    ctaHref: "#menu",
  },
  {
    id: 3,
    eyebrow: "Baked",
    headingLine1: "warm &",
    headingLine2: "flaky.",
    description:
      "Laminated morning buns, roasted hazelnut tarts, and small-batch bakes pulled straight from the oven.",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1920&auto=format&fit=crop",
    tag: "#ARTISANBAKERY",
    ctaText: "Order now",
    ctaHref: "#menu",
  },
];

const SOCIALS = [
  { name: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { name: "Facebook", icon: Facebook, href: "https://facebook.com" },
  { name: "WhatsApp", icon: MessageCircle, href: "https://whatsapp.com" },
];

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // অটো-স্লাইড টাইমার
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [currentSlide, isPaused]);

  // মাউস মুভমেন্টে প্যারালাক্স ইফেক্ট
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const xPos = (clientX / innerWidth - 0.5) * 20;
    const yPos = (clientY / innerHeight - 0.5) * 20;

    gsap.to(imageContainerRef.current, {
      x: xPos,
      y: yPos,
      duration: 1.5,
      ease: "power3.out",
    });
  };

  // GSAP মেইন অ্যানিমেশন
  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power4.inOut" } });

      // 1. Image Clip-Path Reveal & Zoom Out
      tl.fromTo(
        ".hero-photo",
        {
          scale: 1.3,
          clipPath: "polygon(0 0, 0 0, 0 100%, 0% 100%)",
        },
        {
          scale: 1,
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 0% 100%)",
          duration: 1.5,
          ease: "power3.inOut",
        }
      )
        // 2. Text Masking Reveal (হেডিং)
        .fromTo(
          ".hero-heading-line",
          { y: "100%", opacity: 0 },
          { y: "0%", opacity: 1, duration: 1, stagger: 0.15, ease: "power3.out" },
          "-=1.2"
        )
        // 3. Eyebrow & Description Fade Up
        .fromTo(
          ".hero-fade-up",
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" },
          "-=0.8"
        );
    },
    { scope: containerRef, dependencies: [currentSlide] }
  );

  const active = SLIDES[currentSlide];

  return (
    <section
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onMouseMove={handleMouseMove}
      className="relative w-full min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white overflow-hidden flex items-center transition-colors duration-300"
    >
      {/* ফুল স্ক্রিন ইমেজ কন্টেইনার (প্যারালাক্সের জন্য) */}
      <div
        ref={imageContainerRef}
        className="absolute inset-0 w-full h-full scale-110"
      >
        <OptimizedImage
          fill
          sizes="100vw"
          preload
          fetchPriority="high"
          key={currentSlide}
          src={active.image}
          alt={`${active.eyebrow} ${active.headingLine1} ${active.headingLine2}`}
          className="hero-photo w-full h-full object-cover origin-center opacity-45 dark:opacity-100 transition-opacity duration-300"
        />

        {/* লাইট ও ডার্ক ওভারলে (টেক্সট পড়ার জন্য) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#faf8f5]/95 via-[#faf8f5]/75 to-[#faf8f5]/25 dark:from-black/90 dark:via-black/60 dark:to-black/30 transition-colors duration-300"
        />
      </div>

      {/* সূক্ষ্ম ফ্রেম */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute inset-6 border border-stone-900/10 dark:border-white/10 z-10"
      />

      {/* মূল কন্টেন্ট কন্টেইনার */}
      <div className="relative z-20 w-full max-w-[1400px] mx-auto px-8 sm:px-14 lg:px-20 xl:px-24 h-full flex flex-col justify-center pointer-events-none">
        <div className="max-w-2xl mt-20 pointer-events-auto">
          {/* Eyebrow */}
          <p className="hero-fade-up text-2xl sm:text-3xl font-medium text-[#b87328] dark:text-[#ce893b] mb-4 tracking-wide font-serif italic">
            {active.eyebrow}
          </p>

          {/* মূল হেডিং (Masking Effect) */}
          <div className="overflow-hidden">
            <h1 className="hero-heading-line font-sans text-7xl sm:text-8xl xl:text-[7rem] font-black tracking-tighter leading-[0.85] text-stone-900 dark:text-white uppercase">
              {active.headingLine1}
            </h1>
          </div>
          <div className="overflow-hidden">
            <h1 className="hero-heading-line font-sans text-7xl sm:text-8xl xl:text-[7rem] font-black tracking-tighter leading-[0.85] text-stone-900 dark:text-white uppercase">
              {active.headingLine2}
            </h1>
          </div>

          {/* বর্ণনা */}
          <p className="hero-fade-up mt-8 text-base sm:text-lg text-stone-700 dark:text-stone-300 leading-relaxed max-w-lg font-normal dark:font-light tracking-wide">
            {active.description}
          </p>

          {/* CTA বাটন (Modern Fill Effect) */}
          <div className="hero-fade-up mt-12">
            <Link
              href={active.ctaHref}
              className="group relative inline-flex items-center justify-center gap-4 min-w-[220px] px-8 py-5 bg-transparent border border-stone-900/30 dark:border-white/30 text-stone-900 dark:text-white text-sm font-bold tracking-[0.2em] uppercase overflow-hidden transition-colors duration-500 hover:text-white dark:hover:text-black"
            >
              {/* হোভার করার সময় ভেতরে কালার ফিল হবে */}
              <span className="absolute inset-0 w-full h-full bg-stone-900 dark:bg-white origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-0" />

              <span className="relative z-10">{active.ctaText}</span>
              <ArrowRight
                size={18}
                className="relative z-10 transition-transform duration-500 group-hover:translate-x-2"
              />
            </Link>
          </div>
        </div>
      </div>

      {/* সোশ্যাল আইকন (বাম দিকের নিচে) */}
      <div className="hidden sm:flex flex-col items-center gap-5 absolute left-10 bottom-12 z-20 pointer-events-auto">
        {SOCIALS.map(({ name, icon: Icon, href }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            className="text-stone-600 hover:text-stone-950 dark:text-white/60 dark:hover:text-white transition-colors duration-300"
          >
            <Icon size={20} strokeWidth={1.5} />
          </a>
        ))}
        <div className="w-[1px] h-16 bg-stone-900/20 dark:bg-white/20 mt-2" />
      </div>

      {/* ডান দিকের ভার্টিক্যাল ট্যাগ */}
      <div
        aria-hidden="true"
        className="hidden md:flex items-center justify-center absolute right-8 top-1/2 -translate-y-1/2 z-20"
      >
        <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-semibold tracking-[0.4em] uppercase text-stone-700/60 dark:text-white/40 select-none">
          {active.tag}
        </span>
      </div>

      {/* স্লাইডার নাম্বার (ডান দিকের নিচে - Modern Style) */}
      <nav
        aria-label="Hero slide switcher"
        className="flex lg:flex-col gap-6 absolute right-10 bottom-16 z-20 pointer-events-auto"
      >
        {SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className="group flex items-center gap-3 cursor-pointer"
            >
              <span
                className={`h-[2px] transition-all duration-500 ${isActive
                    ? "w-8 bg-[#b87328] dark:bg-[#ce893b]"
                    : "w-4 bg-stone-900/20 group-hover:bg-stone-900/50 dark:bg-white/20 dark:group-hover:bg-white/50"
                  }`}
              />
              <span
                className={`text-sm font-bold tabular-nums transition-colors duration-300 ${isActive
                    ? "text-stone-950 dark:text-white"
                    : "text-stone-600 group-hover:text-stone-900 dark:text-white/40 dark:group-hover:text-white/70"
                  }`}
              >
                0{index + 1}
              </span>
            </button>
          );
        })}
      </nav>
    </section>
  );
}