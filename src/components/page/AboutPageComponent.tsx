"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
    ArrowRight,
    ArrowUpRight,
    Coffee,
    Leaf,
    Award,
    Users,
    Flame,
    Sparkles,
    Clock,
    MapPin,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STATS = [
    { icon: Coffee, value: "15K+", label: "Cups Served" },
    { icon: Leaf, value: "100%", label: "Organic Beans" },
    { icon: Award, value: "12+", label: "Awards Won" },
    { icon: Users, value: "5K+", label: "Happy Customers" },
];

const VALUES = [
    {
        title: "Sourced with Care",
        desc: "We partner directly with farmers across the globe to ensure ethical sourcing and the highest quality beans.",
        image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop",
    },
    {
        title: "Roasted to Perfection",
        desc: "Our master roasters use small-batch techniques to bring out the unique flavor profile of every bean.",
        image: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=800&auto=format&fit=crop",
    },
    {
        title: "Brewed with Passion",
        desc: "Every cup is crafted by our expert baristas who treat coffee-making as an art form.",
        image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=800&auto=format&fit=crop",
    },
];

const ROASTERY_STEPS = [
    {
        step: "01",
        icon: Leaf,
        title: "Direct Harvest",
        desc: "High-altitude seasonal lots selected at peak ripeness from trusted growers.",
    },
    {
        step: "02",
        icon: Flame,
        title: "Small-Batch Roast",
        desc: "Carefully profiled roast curves to highlight sweetness, clarity, and aroma.",
    },
    {
        step: "03",
        icon: Sparkles,
        title: "Cupping & Quality",
        desc: "Every batch is tasted and calibrated so your daily brew stays consistent.",
    },
    {
        step: "04",
        icon: Coffee,
        title: "Precision Pour",
        desc: "Dialed-in extraction and fresh bakery pairings served warm to your table.",
    },
];

export default function AboutPageComponent() {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            if (!containerRef.current) return;

            // হিরো ইমেজ প্যারালাক্স ইফেক্ট
            gsap.to(".about-hero-img", {
                yPercent: 18,
                ease: "none",
                scrollTrigger: {
                    trigger: ".about-hero",
                    start: "top top",
                    end: "bottom top",
                    scrub: true,
                },
            });

            // স্ট্যাটস সেকশন অ্যানিমেশন
            gsap.fromTo(
                ".stat-item",
                { y: 24, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.75,
                    stagger: 0.1,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    scrollTrigger: {
                        trigger: ".stats-grid",
                        start: "top 85%",
                        once: true,
                    },
                }
            );

            // ভ্যালু সেকশন অ্যানিমেশন
            gsap.utils.toArray<HTMLElement>(".value-row").forEach((row, i) => {
                const isEven = i % 2 === 0;
                const imgEl = row.querySelector(".value-img");
                const textEl = row.querySelector(".value-text");

                if (imgEl) {
                    gsap.fromTo(
                        imgEl,
                        { x: isEven ? -36 : 36, opacity: 0 },
                        {
                            x: 0,
                            opacity: 1,
                            duration: 0.85,
                            ease: "power3.out",
                            clearProps: "transform,opacity",
                            scrollTrigger: {
                                trigger: row,
                                start: "top 82%",
                                once: true,
                            },
                        }
                    );
                }

                if (textEl) {
                    gsap.fromTo(
                        textEl,
                        { x: isEven ? 36 : -36, opacity: 0 },
                        {
                            x: 0,
                            opacity: 1,
                            duration: 0.85,
                            ease: "power3.out",
                            clearProps: "transform,opacity",
                            scrollTrigger: {
                                trigger: row,
                                start: "top 82%",
                                once: true,
                            },
                        }
                    );
                }
            });

            // রোস্টারি প্রসেস কার্ড অ্যানিমেশন
            gsap.fromTo(
                ".process-card",
                { y: 28, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.7,
                    stagger: 0.1,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    scrollTrigger: {
                        trigger: ".process-grid",
                        start: "top 84%",
                        once: true,
                    },
                }
            );
        },
        { scope: containerRef }
    );

    return (
        <div
            ref={containerRef}
            className="bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white min-h-screen transition-colors duration-300"
        >
            <PageHeader
                title="Our Story"
                subtitle="More than just coffee. We are a community of dreamers, creators, and coffee lovers."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
                bgImage="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1920&auto=format&fit=crop"
            />

            {/* হিরো সেকশন */}
            <section className="about-hero relative py-24 px-4 md:px-8 overflow-hidden">
                <div className="max-w-[1300px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    {/* টেক্সট */}
                    <div className="space-y-6">
                        <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase">
                            Since 2015
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white leading-[1.1]">
                            Crafting the perfect cup, <br />
                            <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                                one bean at a time.
                            </span>
                        </h2>
                        <p className="text-stone-600 dark:text-stone-400 text-sm md:text-base leading-relaxed">
                            What started as a small passion project in a tiny garage has now
                            grown into one of the most beloved coffee destinations in the city. At
                            Khazen Cafe, we believe that a great cup of coffee has the power to
                            bring people together, spark creativity, and make everyday moments
                            feel special.
                        </p>
                        <p className="text-stone-600 dark:text-stone-400 text-sm md:text-base leading-relaxed">
                            We are committed to sustainability, ethical sourcing, and delivering
                            an unforgettable experience with every sip. Welcome to our family.
                        </p>
                        <Link
                            href="/menu"
                            className="inline-flex items-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black px-8 py-4 text-sm font-bold uppercase tracking-wider transition-all duration-300"
                        >
                            Explore Our Menu <ArrowRight size={18} />
                        </Link>
                    </div>

                    {/* ইমেজ */}
                    <div className="relative h-[400px] md:h-[600px] rounded-3xl overflow-hidden bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 shadow-lg dark:shadow-none">
                        <OptimizedImage
                            fill={false}
                            width={1200}
                            height={900}
                            sizes="(max-width: 768px) 100vw, 50vw"
                            src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=1000&auto=format&fit=crop"
                            alt="Barista at work"
                            className="about-hero-img absolute inset-0 w-full h-[120%] object-cover -top-[10%]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    </div>
                </div>
            </section>

            {/* স্ট্যাটস সেকশন */}
            <section className="py-16 border-y border-stone-200/80 dark:border-white/5 bg-white dark:bg-[#121212] transition-colors duration-300">
                <div className="stats-grid max-w-[1300px] mx-auto px-4 md:px-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {STATS.map((stat, idx) => (
                        <div
                            key={idx}
                            className="stat-item flex flex-col items-center text-center group"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-[#faf8f5] dark:bg-white/5 border border-stone-200/80 dark:border-transparent flex items-center justify-center text-[#b87328] dark:text-[#ce893b] mb-4 group-hover:bg-[#ce893b] group-hover:text-black transition-all duration-300">
                                <stat.icon size={24} />
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white mb-1">
                                {stat.value}
                            </h3>
                            <p className="text-stone-500 text-xs uppercase tracking-widest">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* আমাদের মূল্যবোধ */}
            <section className="py-24 px-4 md:px-8">
                <div className="max-w-[1300px] mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white mb-4">
                            Our Core{" "}
                            <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                                Values
                            </span>
                        </h2>
                        <p className="text-stone-600 dark:text-stone-400 max-w-2xl mx-auto">
                            The principles that guide us from the moment we source our beans to
                            the moment we hand you your cup.
                        </p>
                    </div>

                    <div className="space-y-24">
                        {VALUES.map((value, idx) => {
                            const isEven = idx % 2 === 0;
                            return (
                                <div
                                    key={idx}
                                    className={`value-row flex flex-col lg:flex-row gap-12 items-center ${isEven ? "" : "lg:flex-row-reverse"
                                        }`}
                                >
                                    {/* ইমেজ */}
                                    <div className="value-img w-full lg:w-1/2 relative h-[300px] md:h-[450px] rounded-3xl overflow-hidden group bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 shadow-sm dark:shadow-none">
                                        <OptimizedImage
                                            fill
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            src={value.image}
                                            alt={value.title}
                                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-black/15 dark:bg-black/20" />
                                    </div>

                                    {/* টেক্সট */}
                                    <div className="value-text w-full lg:w-1/2 space-y-6">
                                        <div className="w-12 h-12 rounded-full bg-[#ce893b]/15 dark:bg-[#ce893b]/10 border border-[#ce893b]/30 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] font-black text-xl">
                                            0{idx + 1}
                                        </div>
                                        <h3 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-white">
                                            {value.title}
                                        </h3>
                                        <p className="text-stone-600 dark:text-stone-400 leading-relaxed text-base md:text-lg">
                                            {value.desc}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* নতুন সেকশন: রোস্টারি প্রসেস */}
            <section className="py-24 px-4 md:px-8 border-t border-stone-200/80 dark:border-white/5 bg-white/60 dark:bg-[#121212]/50 transition-colors duration-300">
                <div className="max-w-[1300px] mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                        <div>
                            <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
                                How We Brew
                            </p>
                            <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight">
                                From Farm To{" "}
                                <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                                    Roastery
                                </span>
                            </h2>
                        </div>
                        <p className="text-stone-600 dark:text-stone-400 text-sm max-w-md">
                            Every detail—from green bean selection to water mineral balance—is
                            tuned for warmth and clarity.
                        </p>
                    </div>

                    <div className="process-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {ROASTERY_STEPS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.step}
                                    className="process-card group p-6 rounded-3xl bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 hover:border-[#ce893b]/60 shadow-xs hover:shadow-lg dark:shadow-none transition-all duration-300 flex flex-col"
                                >
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="w-12 h-12 rounded-2xl bg-[#faf8f5] dark:bg-white/5 border border-stone-200/80 dark:border-white/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] group-hover:bg-[#ce893b] group-hover:text-black transition-colors duration-300">
                                            <Icon size={20} />
                                        </div>
                                        <span className="text-2xl font-black text-stone-300 dark:text-white/15 group-hover:text-[#ce893b]/60 transition-colors">
                                            {item.step}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* নতুন সেকশন: ভিজিট ও এক্সপেরিয়েন্স ব্যানার */}
            <section className="py-20 px-4 md:px-8 border-t border-stone-200/80 dark:border-white/5">
                <div className="max-w-[1300px] mx-auto rounded-3xl bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 p-8 md:p-14 shadow-md dark:shadow-none flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 transition-colors duration-300">
                    <div className="space-y-4 max-w-2xl">
                        <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase">
                            Visit Khazen Cafe
                        </p>
                        <h2 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white leading-tight">
                            Pull Up a Chair &amp;{" "}
                            <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                                Taste The Craft
                            </span>
                        </h2>
                        <p className="text-stone-600 dark:text-stone-400 text-sm md:text-base">
                            Stop by for your morning espresso, afternoon pastry pairing, or a quiet
                            corner to unwind.
                        </p>
                        <div className="flex flex-wrap items-center gap-6 pt-2 text-xs md:text-sm text-stone-700 dark:text-stone-300">
                            <span className="inline-flex items-center gap-2">
                                <Clock size={15} className="text-[#b87328] dark:text-[#ce893b]" />
                                Mon - Sun: 8:00 AM - 11:00 PM
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <MapPin size={15} className="text-[#b87328] dark:text-[#ce893b]" />
                                123 Coffee Street, NY
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0">
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black text-xs font-extrabold uppercase tracking-wider transition-all duration-300"
                        >
                            <span>Shop Beans &amp; Gear</span>
                            <ArrowUpRight size={16} />
                        </Link>
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-stone-300 dark:border-white/20 text-stone-900 dark:text-white hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] text-xs font-bold uppercase tracking-wider transition-all duration-300"
                        >
                            <span>Contact Us</span>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}