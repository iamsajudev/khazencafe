"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import {
    Calendar,
    Clock,
    Users,
    Phone,
    CheckCircle2,
    ArrowRight,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Reservation() {
    const sectionRef = useRef<HTMLElement>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    useGSAP(
        () => {
            if (!sectionRef.current) return;

            // ব্যাকগ্রাউন্ড ইমেজ প্যারালাক্স
            gsap.fromTo(
                ".reservation-bg",
                { y: -40, scale: 1.08 },
                {
                    y: 40,
                    scale: 1,
                    ease: "none",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true,
                    },
                }
            );

            // ফর্ম কার্ড এন্ট্রি অ্যানিমেশন
            gsap.fromTo(
                ".reservation-card",
                { y: 36, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.85,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 80%",
                        once: true,
                    },
                }
            );
        },
        { scope: sectionRef }
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitted(true);
        setTimeout(() => setIsSubmitted(false), 5000);
    };

    return (
        <section
            ref={sectionRef}
            className="relative w-full min-h-screen flex items-center justify-center py-16 px-4 md:px-8 overflow-hidden bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white transition-colors duration-300"
        >
            {/* ফুল-স্ক্রিন ব্যাকগ্রাউন্ড ইমেজ */}
            <div className="absolute inset-0 w-full h-full overflow-hidden">
                <OptimizedImage
                    fill
                    sizes="100vw"
                    src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=1920&auto=format&fit=crop"
                    alt="Cafe Interior"
                    className="reservation-bg absolute inset-0 w-full h-full object-cover opacity-20 dark:opacity-40 transition-opacity duration-300"
                />
                {/* লাইট ও ডার্ক ওভারলে */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#faf8f5] via-[#faf8f5]/80 to-[#faf8f5] dark:from-[#0a0a0a] dark:via-[#0a0a0a]/70 dark:to-[#0a0a0a] transition-colors duration-300"
                />
            </div>

            <div className="relative z-10 w-full max-w-5xl">
                {/* গ্লাস-মরফিজম বুকিং কার্ড */}
                <div className="reservation-card bg-white/90 dark:bg-[#121212]/80 backdrop-blur-2xl border border-stone-200 dark:border-white/10 rounded-3xl shadow-xl dark:shadow-[0_20px_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col lg:flex-row items-center transition-colors duration-300">
                    {/* বাম দিক: টেক্সট */}
                    <div className="lg:w-[40%] p-8 md:p-12 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-white/10 relative overflow-hidden w-full">
                        {/* কার্ডের ভেতরে গোল্ডেন গ্লো */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 left-0 w-48 h-48 bg-[#ce893b]/15 dark:bg-[#ce893b]/20 blur-[60px] rounded-full -translate-x-1/2 -translate-y-1/2"
                        />

                        <div className="relative z-10 py-4 lg:py-12">
                            <p className="text-[#b87328] dark:text-[#ce893b] text-[11px] font-bold tracking-[0.25em] uppercase mb-4">
                                Exclusive Dining
                            </p>
                            <h2 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white leading-[1.15] mb-6">
                                Reserve Your <br /> Table Tonight
                            </h2>
                            <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed mb-8">
                                Experience the perfect blend of ambiance and flavor. Book your
                                spot in advance for an unforgettable evening at Khazen Cafe.
                            </p>

                            {/* অতিরিক্ত তথ্য */}
                            <div className="space-y-4 border-t border-stone-200 dark:border-white/10 pt-6">
                                <div className="flex items-center gap-3 text-stone-700 dark:text-stone-300">
                                    <div className="w-8 h-8 rounded-full bg-stone-100 dark:bg-white/5 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] shrink-0">
                                        <Clock size={14} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-stone-500">Opening Hours</p>
                                        <p className="text-sm font-medium text-stone-900 dark:text-stone-200">
                                            Mon - Sun: 8:00 AM - 11:00 PM
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-stone-700 dark:text-stone-300">
                                    <div className="w-8 h-8 rounded-full bg-stone-100 dark:bg-white/5 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] shrink-0">
                                        <Phone size={14} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-stone-500">Reservation Hotline</p>
                                        <p className="text-sm font-medium text-stone-900 dark:text-stone-200">
                                            +1 (208) 555-0112
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ডান দিক: ফর্ম */}
                    <div className="lg:w-[60%] p-8 md:p-12 w-full">
                        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-6">
                            Make a Reservation
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* নাম */}
                                <div className="relative group">
                                    <input
                                        type="text"
                                        required
                                        placeholder="Full Name"
                                        className="w-full bg-transparent border-b border-stone-300 dark:border-white/20 py-3 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors peer placeholder-transparent"
                                        id="name"
                                    />
                                    <label
                                        htmlFor="name"
                                        className="absolute left-0 top-3 text-stone-500 text-sm transition-all peer-focus:-top-3 peer-focus:text-xs peer-focus:text-[#b87328] dark:peer-focus:text-[#ce893b] peer-valid:-top-3 peer-valid:text-xs peer-valid:text-[#b87328] dark:peer-valid:text-[#ce893b]"
                                    >
                                        Full Name
                                    </label>
                                </div>

                                {/* ফোন */}
                                <div className="relative group">
                                    <input
                                        type="tel"
                                        required
                                        placeholder="Phone Number"
                                        className="w-full bg-transparent border-b border-stone-300 dark:border-white/20 py-3 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors peer placeholder-transparent"
                                        id="phone"
                                    />
                                    <label
                                        htmlFor="phone"
                                        className="absolute left-0 top-3 text-stone-500 text-sm transition-all peer-focus:-top-3 peer-focus:text-xs peer-focus:text-[#b87328] dark:peer-focus:text-[#ce893b] peer-valid:-top-3 peer-valid:text-xs peer-valid:text-[#b87328] dark:peer-valid:text-[#ce893b]"
                                    >
                                        Phone Number
                                    </label>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* ডেট */}
                                <div className="relative group">
                                    <label className="text-[11px] text-stone-500 uppercase tracking-wider mb-2 block">
                                        Select Date
                                    </label>
                                    <div className="flex items-center border-b border-stone-300 dark:border-white/20 focus-within:border-[#ce893b] transition-colors pb-2">
                                        <Calendar
                                            size={16}
                                            className="text-stone-500 mr-3 shrink-0"
                                        />
                                        <input
                                            type="date"
                                            required
                                            className="bg-transparent text-stone-900 dark:text-white text-sm w-full focus:outline-none dark:[color-scheme:dark]"
                                        />
                                    </div>
                                </div>

                                {/* টাইম */}
                                <div className="relative group">
                                    <label className="text-[11px] text-stone-500 uppercase tracking-wider mb-2 block">
                                        Select Time
                                    </label>
                                    <div className="flex items-center border-b border-stone-300 dark:border-white/20 focus-within:border-[#ce893b] transition-colors pb-2">
                                        <Clock
                                            size={16}
                                            className="text-stone-500 mr-3 shrink-0"
                                        />
                                        <input
                                            type="time"
                                            required
                                            className="bg-transparent text-stone-900 dark:text-white text-sm w-full focus:outline-none dark:[color-scheme:dark]"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* গেস্ট সংখ্যা */}
                            <div className="relative">
                                <label className="text-[11px] text-stone-500 uppercase tracking-wider mb-2 block">
                                    Number of Guests
                                </label>
                                <div className="flex items-center border-b border-stone-300 dark:border-white/20 focus-within:border-[#ce893b] transition-colors pb-2">
                                    <Users size={16} className="text-stone-500 mr-3 shrink-0" />
                                    <select
                                        required
                                        defaultValue=""
                                        className="bg-transparent text-stone-900 dark:text-white text-sm w-full focus:outline-none appearance-none cursor-pointer"
                                    >
                                        <option
                                            value=""
                                            disabled
                                            className="text-stone-500 bg-white dark:bg-[#121212]"
                                        >
                                            Select guests
                                        </option>
                                        <option
                                            value="1"
                                            className="bg-white dark:bg-[#121212]"
                                        >
                                            1 Person
                                        </option>
                                        <option
                                            value="2"
                                            className="bg-white dark:bg-[#121212]"
                                        >
                                            2 People
                                        </option>
                                        <option
                                            value="3"
                                            className="bg-white dark:bg-[#121212]"
                                        >
                                            3 People
                                        </option>
                                        <option
                                            value="4"
                                            className="bg-white dark:bg-[#121212]"
                                        >
                                            4 People
                                        </option>
                                        <option
                                            value="5+"
                                            className="bg-white dark:bg-[#121212]"
                                        >
                                            5+ People
                                        </option>
                                    </select>
                                    <svg
                                        className="w-4 h-4 text-stone-500 pointer-events-none shrink-0"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M19 9l-7 7-7-7"
                                        />
                                    </svg>
                                </div>
                            </div>

                            {/* সাবমিট বাটন */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    data-no-loader
                                    className="group relative w-full bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden cursor-pointer"
                                >
                                    {isSubmitted ? (
                                        <span className="flex items-center gap-2">
                                            <CheckCircle2 size={18} /> Booking Confirmed!
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2 relative z-10">
                                            Confirm Reservation{" "}
                                            <ArrowRight
                                                size={18}
                                                className="group-hover:translate-x-1 transition-transform"
                                            />
                                        </span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}