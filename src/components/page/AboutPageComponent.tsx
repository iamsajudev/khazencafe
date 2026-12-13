"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Coffee, Leaf, Award, Users } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";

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

export default function AboutPageComponent() {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            // হিরো ইমেজ প্যারালাক্স ইফেক্ট
            gsap.to(".about-hero-img", {
                yPercent: 20,
                ease: "none",
                scrollTrigger: {
                    trigger: ".about-hero",
                    start: "top top",
                    end: "bottom top",
                    scrub: true,
                },
            });

            // স্ট্যাটস সেকশন অ্যানিমেশন
            gsap.from(".stat-item", {
                y: 30,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".stats-grid",
                    start: "top 85%",
                },
            });

            // ভ্যালু সেকশন অ্যানিমেশন
            gsap.utils.toArray(".value-row").forEach((row: any, i) => {
                const isEven = i % 2 === 0;
                gsap.from(row.querySelector(".value-img"), {
                    x: isEven ? -50 : 50,
                    opacity: 0,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: row,
                        start: "top 80%",
                    },
                });
                gsap.from(row.querySelector(".value-text"), {
                    x: isEven ? 50 : -50,
                    opacity: 0,
                    duration: 1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: row,
                        start: "top 80%",
                    },
                });
            });
        },
        { scope: containerRef }
    );

    return (
        <div ref={containerRef} className="bg-[#0a0a0a] min-h-screen">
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
                        <p className="text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase">
                            Since 2015
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-white leading-[1.1]">
                            Crafting the perfect cup, <br />
                            <span className="text-[#ce893b] italic font-serif">one bean at a time.</span>
                        </h2>
                        <p className="text-stone-400 text-sm md:text-base leading-relaxed">
                            What started as a small passion project in a tiny garage has now grown into one of the most beloved coffee destinations in the city. At Khazen Cafe, we believe that a great cup of coffee has the power to bring people together, spark creativity, and make everyday moments feel special.
                        </p>
                        <p className="text-stone-400 text-sm md:text-base leading-relaxed">
                            We are committed to sustainability, ethical sourcing, and delivering an unforgettable experience with every sip. Welcome to our family.
                        </p>
                        <Link
                            href="/menu"
                            className="inline-flex items-center gap-2 bg-[#ce893b] hover:bg-white text-black px-8 py-4 text-sm font-bold uppercase tracking-wider transition-all duration-300"
                        >
                            Explore Our Menu <ArrowRight size={18} />
                        </Link>
                    </div>

                    {/* ইমেজ */}
                    <div className="relative h-[400px] md:h-[600px] rounded-3xl overflow-hidden border border-white/10">
                        <img
                            src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=1000&auto=format&fit=crop"
                            alt="Barista at work"
                            className="about-hero-img absolute inset-0 w-full h-[120%] object-cover -top-[10%]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                </div>
            </section>

            {/* স্ট্যাটস সেকশন */}
            <section className="py-16 border-y border-white/5 bg-[#121212]">
                <div className="stats-grid max-w-[1300px] mx-auto px-4 md:px-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {STATS.map((stat, idx) => (
                        <div key={idx} className="stat-item flex flex-col items-center text-center group">
                            <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-[#ce893b] mb-4 group-hover:bg-[#ce893b] group-hover:text-black transition-all duration-300">
                                <stat.icon size={24} />
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black text-white mb-1">{stat.value}</h3>
                            <p className="text-stone-500 text-xs uppercase tracking-widest">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* আমাদের মূল্যবোধ */}
            <section className="py-24 px-4 md:px-8">
                <div className="max-w-[1300px] mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                            Our Core <span className="text-[#ce893b] italic font-serif">Values</span>
                        </h2>
                        <p className="text-stone-400 max-w-2xl mx-auto">
                            The principles that guide us from the moment we source our beans to the moment we hand you your cup.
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
                                    <div className="value-img w-full lg:w-1/2 relative h-[300px] md:h-[450px] rounded-3xl overflow-hidden group border border-white/5">
                                        <img
                                            src={value.image}
                                            alt={value.title}
                                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-black/20" />
                                    </div>

                                    {/* টেক্সট */}
                                    <div className="value-text w-full lg:w-1/2 space-y-6">
                                        <div className="w-12 h-12 rounded-full bg-[#ce893b]/10 flex items-center justify-center text-[#ce893b] font-black text-xl">
                                            0{idx + 1}
                                        </div>
                                        <h3 className="text-3xl md:text-4xl font-bold text-white">{value.title}</h3>
                                        <p className="text-stone-400 leading-relaxed text-base md:text-lg">
                                            {value.desc}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
}