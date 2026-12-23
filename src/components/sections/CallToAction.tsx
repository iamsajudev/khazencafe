"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import {
    ArrowUpRight,
    Play,
    Leaf,
    ShieldCheck,
    Heart,
    Zap,
    Sparkles,
    X,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FEATURES = [
    {
        icon: Leaf,
        title: "100% Organic",
        subtitle: "Ethically sourced premium beans",
    },
    {
        icon: ShieldCheck,
        title: "No Chemicals",
        subtitle: "Pure, clean ingredients only",
    },
    {
        icon: Heart,
        title: "Naturally Sweet",
        subtitle: "Balanced flavor, healthy choice",
    },
    {
        icon: Zap,
        title: "Boosts Energy",
        subtitle: "Crafted for daily freshness",
    },
];

export default function CallToAction() {
    const sectionRef = useRef<HTMLElement>(null);
    const [storyOpen, setStoryOpen] = useState(false);

    useGSAP(
        () => {
            const tl = gsap.timeline({
                defaults: { ease: "power3.out" },
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    toggleActions: "play none none none",
                },
            });

            tl.fromTo(
                ".cta-left",
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, clearProps: "all" }
            )
                .fromTo(
                    ".cta-center",
                    { scale: 0.9, y: 24, opacity: 0 },
                    { scale: 1, y: 0, opacity: 1, duration: 1, clearProps: "all" },
                    "-=0.6"
                )
                .fromTo(
                    ".cta-right-item",
                    { x: 30, opacity: 0 },
                    { x: 0, opacity: 1, duration: 0.8, stagger: 0.1, clearProps: "all" },
                    "-=0.8"
                );

            gsap.to(".cta-float", {
                y: -10,
                duration: 2.8,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
            });
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="relative bg-[#faf8f5] dark:bg-[#080808] text-stone-900 dark:text-white py-24 md:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden border-t border-stone-200/80 dark:border-white/10 transition-colors duration-300"
        >
            {/* ব্যাকগ্রাউন্ড গ্রিড এবং গ্লো */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(206,137,59,0.14),transparent_60%)]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.04] [background-image:linear-gradient(to_right,#1c1917_1px,transparent_1px),linear-gradient(to_bottom,#1c1917_1px,transparent_1px)] dark:[background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:44px_44px]"
            />

            <div className="relative max-w-[1320px] mx-auto z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8">
                {/* ১. বাম দিক: টেক্সট ও বাটন */}
                <div className="lg:col-span-4 space-y-6 text-center lg:text-left">
                    <div className="cta-left inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-white/[0.04] border border-[#ce893b]/40 dark:border-[#ce893b]/30 text-[#b87328] dark:text-[#ce893b] text-[11px] font-semibold tracking-[0.2em] uppercase shadow-xs dark:shadow-none">
                        <Sparkles size={13} />
                        <span>Crafted for Every Taste</span>
                    </div>

                    <h2 className="cta-left text-4xl sm:text-5xl font-black text-stone-900 dark:text-white tracking-tight leading-[1.08]">
                        Fresh &amp; Healthy{" "}
                        <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-[#b87328] via-[#ce893b] to-[#8f5518] dark:from-[#e5c76b] dark:via-[#ce893b] dark:to-[#f7e3a1]">
                            Drinks Collection
                        </span>
                    </h2>

                    <p className="cta-left text-stone-600 dark:text-stone-400 text-sm sm:text-[15px] leading-relaxed max-w-md mx-auto lg:mx-0">
                        Every cup is prepared with small-batch freshness, clean ingredients,
                        and bold character. Discover signature blends made for everyday
                        rituals.
                    </p>

                    <div className="cta-left flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                        <Link
                            href="/menu"
                            className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#d4b65c] to-[#ce893b] text-black text-xs font-extrabold uppercase tracking-[0.14em] shadow-[0_10px_30px_-10px_rgba(206,137,59,0.65)] transition-all duration-300 hover:brightness-110 hover:scale-[1.02] active:scale-[0.99]"
                        >
                            <span>Explore Menu</span>
                            <ArrowUpRight
                                size={16}
                                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </Link>

                        <button
                            type="button"
                            data-no-loader
                            onClick={() => setStoryOpen(true)}
                            className="group inline-flex items-center gap-3 px-4 py-2 rounded-full text-stone-800 hover:text-[#b87328] dark:text-white/90 dark:hover:text-[#e5c76b] transition-colors cursor-pointer"
                        >
                            <span className="w-11 h-11 rounded-full bg-white dark:bg-white/[0.04] border border-stone-300 dark:border-white/15 flex items-center justify-center backdrop-blur-sm transition-all duration-300 group-hover:border-[#ce893b] group-hover:bg-[#ce893b]/15">
                                <Play
                                    size={15}
                                    className="ml-0.5 fill-current transition-transform duration-300 group-hover:scale-110"
                                />
                            </span>
                            <span className="text-xs font-bold uppercase tracking-[0.14em]">
                                Watch Story
                            </span>
                        </button>
                    </div>
                </div>

                {/* ২. মাঝখান: ইমেজ কার্ড */}
                <div className="lg:col-span-4 flex justify-center relative">
                    <div className="cta-center cta-float relative">
                        <div
                            aria-hidden="true"
                            className="absolute -inset-4 bg-gradient-to-tr from-[#ce893b]/25 via-[#f3d582]/10 to-transparent blur-2xl rounded-[48px]"
                        />

                        <div className="relative w-[290px] h-[370px] sm:w-[320px] sm:h-[410px] rounded-[36px] p-2 bg-gradient-to-b from-stone-900/15 via-stone-900/5 to-transparent dark:from-white/20 dark:via-white/5 dark:to-transparent backdrop-blur-md shadow-2xl">
                            <div className="relative w-full h-full rounded-[28px] overflow-hidden border border-stone-200/80 dark:border-white/10">
                                <OptimizedImage
                                    fill
                                    sizes="320px"
                                    src="https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=900&auto=format&fit=crop"
                                    alt="Artisan latte art pour"
                                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                                <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-between">
                                    <div>
                                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#e5c76b] font-semibold">
                                            Signature Pour
                                        </p>
                                        <p className="text-white text-sm font-bold mt-0.5">
                                            Velvet Roast Series
                                        </p>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-full bg-[#ce893b]/25 border border-[#ce893b]/40 text-[#f3d582] text-[11px] font-semibold">
                                        Fresh Daily
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ৩. ডান দিক: ফিচার কার্ড */}
                <div className="lg:col-span-4 flex flex-col gap-3.5 max-w-md w-full mx-auto lg:ml-auto">
                    {FEATURES.map((feat, idx) => {
                        const Icon = feat.icon;
                        return (
                            <div
                                key={idx}
                                className="cta-right-item group flex items-center gap-4 p-3.5 rounded-2xl bg-white hover:bg-stone-50 dark:bg-white/[0.025] dark:hover:bg-white/[0.06] border border-stone-200/90 dark:border-white/[0.07] hover:border-[#ce893b]/50 transition-all duration-300 backdrop-blur-sm shadow-xs dark:shadow-none"
                            >
                                <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-[#ce893b]/20 to-transparent border border-[#ce893b]/30 flex items-center justify-center text-[#b87328] dark:text-[#e5c76b] transition-transform duration-300 group-hover:scale-105">
                                    <Icon size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-stone-900 dark:text-white text-sm font-bold tracking-wide group-hover:text-[#b87328] dark:group-hover:text-[#f3d582] transition-colors">
                                        {feat.title}
                                    </h3>
                                    <p className="text-stone-600 dark:text-stone-400 text-xs mt-0.5 truncate">
                                        {feat.subtitle}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* স্টোরি মডাল */}
            {storyOpen && (
                <div
                    data-no-loader
                    role="dialog"
                    aria-modal="true"
                    aria-label="Our Story"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 dark:bg-black/80 backdrop-blur-sm"
                    onClick={() => setStoryOpen(false)}
                >
                    <div
                        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#111111] border border-stone-200 dark:border-white/15 p-6 sm:p-8 text-stone-900 dark:text-white shadow-2xl transition-colors duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b87328] dark:text-[#ce893b]">
                                Behind The Brew
                            </span>
                            <button
                                type="button"
                                data-no-loader
                                onClick={() => setStoryOpen(false)}
                                aria-label="Close modal"
                                className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-white/5 dark:hover:bg-white/10 flex items-center justify-center text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <h3 className="text-2xl font-black mb-3">
                            Crafted With Care From Bean to Cup
                        </h3>
                        <p className="text-stone-600 dark:text-stone-300 text-sm leading-relaxed mb-6">
                            Replace this modal content with an embedded YouTube/MP4 story video
                            or a short brand story highlight whenever you&apos;re ready.
                        </p>
                        <div className="flex justify-end">
                            <button
                                type="button"
                                data-no-loader
                                onClick={() => setStoryOpen(false)}
                                className="px-5 py-2.5 rounded-full bg-[#ce893b] text-black text-xs font-bold uppercase tracking-wider hover:bg-[#b87328] hover:text-white dark:hover:bg-[#e5c76b] dark:hover:text-black transition-colors cursor-pointer"
                            >
                                Got it
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}