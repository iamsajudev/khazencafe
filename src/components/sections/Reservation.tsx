"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Calendar, Clock, Users, Phone, User, CheckCircle2, ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Reservation() {
    const sectionRef = useRef<HTMLElement>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    useGSAP(
        () => {
            // ব্যাকগ্রাউন্ড ইমেজ প্যারালাক্স
            gsap.fromTo(".reservation-bg",
                { y: -50, scale: 1.1 },
                {
                    y: 50,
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
            gsap.from(".reservation-card", {
                y: 60,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 75%",
                },
            });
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
            className="relative w-full min-h-screen flex items-center justify-center py-16 px-4 md:px-8 overflow-hidden bg-[#0a0a0a]"
        >
            {/* ফুল-স্ক্রিন ব্যাকগ্রাউন্ড ইমেজ */}
            <div className="absolute inset-0 w-full h-full overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=1920&auto=format&fit=crop"
                    alt="Cafe Interior"
                    className="reservation-bg absolute inset-0 w-full h-full object-cover opacity-40"
                />
                {/* ডার্ক ওভারলে */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/70 to-[#0a0a0a]" />
            </div>

            <div className="relative z-10 w-full max-w-5xl">
                {/* গ্লাস-মরফিজম বুকিং কার্ড */}
                <div className="reservation-card bg-[#121212]/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_20px_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col lg:flex-row items-center">

                    {/* বাম দিক: টেক্সট */}
                    <div className="lg:w-[40%] p-8 md:p-12 border-b lg:border-b-0 lg:border-r border-white/10 relative overflow-hidden">
                        {/* কার্ডের ভেতরে গোল্ডেন গ্লো */}
                        <div className="absolute top-0 left-0 w-48 h-48 bg-[#ce893b]/20 blur-[60px] rounded-full -translate-x-1/2 -translate-y-1/2" />

                        <div className="relative z-10 py-15">
                            <p className="text-[#ce893b] text-[11px] font-bold tracking-[0.25em] uppercase mb-4">
                                Exclusive Dining
                            </p>
                            <h2 className="text-3xl md:text-4xl font-black text-white leading-[1.15] mb-6">
                                Reserve Your <br /> Table Tonight
                            </h2>
                            <p className="text-stone-400 text-sm leading-relaxed mb-8">
                                Experience the perfect blend of ambiance and flavor. Book your spot in advance for an unforgettable evening at Khazen Cafe.
                            </p>

                            {/* অতিরিক্ত তথ্য */}
                            <div className="space-y-4 border-t border-white/10 pt-6">
                                <div className="flex items-center gap-3 text-stone-300">
                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#ce893b]">
                                        <Clock size={14} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-stone-500">Opening Hours</p>
                                        <p className="text-sm font-medium">Mon - Sun: 8:00 AM - 11:00 PM</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-stone-300">
                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#ce893b]">
                                        <Phone size={14} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-stone-500">Reservation Hotline</p>
                                        <p className="text-sm font-medium">+1 (208) 555-0112</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ডান দিক: ফর্ম */}
                    <div className="lg:w-[60%] p-8 md:p-12">
                        <h3 className="text-xl font-bold text-white mb-6">Make a Reservation</h3>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* নাম */}
                                <div className="relative group">
                                    <input
                                        type="text"
                                        required
                                        placeholder="Full Name"
                                        className="w-full bg-transparent border-b border-white/20 py-3 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors peer placeholder-transparent"
                                        id="name"
                                    />
                                    <label htmlFor="name" className="absolute left-0 top-3 text-stone-500 text-sm transition-all peer-focus:-top-3 peer-focus:text-xs peer-focus:text-[#ce893b] peer-valid:-top-3 peer-valid:text-xs peer-valid:text-[#ce893b]">
                                        Full Name
                                    </label>
                                </div>

                                {/* ফোন */}
                                <div className="relative group">
                                    <input
                                        type="tel"
                                        required
                                        placeholder="Phone Number"
                                        className="w-full bg-transparent border-b border-white/20 py-3 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors peer placeholder-transparent"
                                        id="phone"
                                    />
                                    <label htmlFor="phone" className="absolute left-0 top-3 text-stone-500 text-sm transition-all peer-focus:-top-3 peer-focus:text-xs peer-focus:text-[#ce893b] peer-valid:-top-3 peer-valid:text-xs peer-valid:text-[#ce893b]">
                                        Phone Number
                                    </label>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* ডেট */}
                                <div className="relative group">
                                    <label className="text-[11px] text-stone-500 uppercase tracking-wider mb-2 block">Select Date</label>
                                    <div className="flex items-center border-b border-white/20 focus-within:border-[#ce893b] transition-colors pb-2">
                                        <Calendar size={16} className="text-stone-500 mr-3" />
                                        <input
                                            type="date"
                                            required
                                            className="bg-transparent text-white text-sm w-full focus:outline-none [color-scheme:dark]"
                                        />
                                    </div>
                                </div>

                                {/* টাইম */}
                                <div className="relative group">
                                    <label className="text-[11px] text-stone-500 uppercase tracking-wider mb-2 block">Select Time</label>
                                    <div className="flex items-center border-b border-white/20 focus-within:border-[#ce893b] transition-colors pb-2">
                                        <Clock size={16} className="text-stone-500 mr-3" />
                                        <input
                                            type="time"
                                            required
                                            className="bg-transparent text-white text-sm w-full focus:outline-none [color-scheme:dark]"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* গেস্ট সংখ্যা */}
                            <div className="relative">
                                <label className="text-[11px] text-stone-500 uppercase tracking-wider mb-2 block">Number of Guests</label>
                                <div className="flex items-center border-b border-white/20 focus-within:border-[#ce893b] transition-colors pb-2">
                                    <Users size={16} className="text-stone-500 mr-3" />
                                    <select
                                        required
                                        defaultValue=""
                                        className="bg-transparent text-white text-sm w-full focus:outline-none appearance-none cursor-pointer"
                                    >
                                        <option value="" disabled className="text-stone-500 bg-[#121212]">Select guests</option>
                                        <option value="1" className="bg-[#121212]">1 Person</option>
                                        <option value="2" className="bg-[#121212]">2 People</option>
                                        <option value="3" className="bg-[#121212]">3 People</option>
                                        <option value="4" className="bg-[#121212]">4 People</option>
                                        <option value="5+" className="bg-[#121212]">5+ People</option>
                                    </select>
                                    <svg className="w-4 h-4 text-stone-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>

                            {/* সাবমিট বাটন */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    className="group relative w-full bg-[#ce893b] hover:bg-white text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden"
                                >
                                    {isSubmitted ? (
                                        <span className="flex items-center gap-2">
                                            <CheckCircle2 size={18} /> Booking Confirmed!
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2 relative z-10">
                                            Confirm Reservation <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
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