"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BLOGS = [
    {
        id: 1,
        title: "The Art of Perfect Pour-Over",
        category: "Brewing Guide",
        date: "Oct 12, 2023",
        readTime: "5 min read",
        image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop",
        excerpt: "Discover the secrets to a flawless pour-over, from water temperature to the ideal grind size.",
    },
    {
        id: 2,
        title: "Inside Our Roastery",
        category: "Behind the Scenes",
        date: "Nov 05, 2023",
        readTime: "4 min read",
        image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop",
        excerpt: "Take a tour of our small-batch roastery and see how we bring out the best flavors in every bean.",
    },
    {
        id: 3,
        title: "Pairing Pastries with Coffee",
        category: "Tasting Notes",
        date: "Dec 01, 2023",
        readTime: "6 min read",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop",
        excerpt: "A guide to matching the perfect flaky croissant or rich tart with your favorite brew.",
    },
];

export default function LatestBlog() {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            // হেডার অ্যানিমেশন
            gsap.from(".blog-header", {
                y: 30,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                    toggleActions: "play none none none",
                },
            });

            // কার্ড অ্যানিমেশন (ফিক্স করা হয়েছে)
            // fromTo ব্যবহার করে নিশ্চিত করা হয়েছে যে অ্যানিমেশন শেষে opacity 1 হবে
            gsap.fromTo(
                ".blog-card",
                { scale: 0.95, opacity: 0 }, // শুরু
                {
                    scale: 1,
                    opacity: 1, // শেষ
                    duration: 0.8,
                    stagger: 0.15,
                    ease: "power3.out",
                    clearProps: "all", // অ্যানিমেশন শেষে সব স্টাইল রিসেট হবে, যাতে কার্ড স্বাভাবিক থাকে
                    scrollTrigger: {
                        trigger: ".blog-grid",
                        start: "top 95%", // স্ক্রিনে আসার আগেই ট্রিগার হবে
                        toggleActions: "play none none none",
                    },
                }
            );
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="relative bg-[#0a0a0a] py-24 px-4 md:px-8 border-t border-white/5 overflow-hidden"
        >
            <div className="max-w-[1300px] mx-auto z-10 relative">

                {/* সেকশন হেডার */}
                <div className="blog-header flex flex-col md:flex-row justify-between items-end mb-14 gap-6">
                    <div>
                        <p className="text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
                            From The Journal
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                            Latest <span className="text-[#ce893b] italic font-serif">Stories</span>
                        </h2>
                    </div>
                    <Link
                        href="/blog"
                        className="group flex items-center gap-2 text-white hover:text-[#ce893b] transition-colors pb-1 border-b border-transparent hover:border-[#ce893b]"
                    >
                        <span className="text-sm font-bold uppercase tracking-widest">View All Articles</span>
                        <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </Link>
                </div>

                {/* ব্লগ গ্রিড */}
                <div className="blog-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {BLOGS.map((blog) => (
                        <Link
                            href={`/blog/${blog.id}`}
                            key={blog.id}
                            className="blog-card group flex flex-col bg-[#121212] border border-white/5 rounded-2xl overflow-hidden hover:border-[#ce893b]/40 transition-all duration-500"
                        >
                            {/* ইমেজ সেকশন */}
                            <div className="relative h-60 overflow-hidden">
                                <img
                                    src={blog.image}
                                    alt={blog.title}
                                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />

                                {/* ক্যাটাগরি ট্যাগ */}
                                <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider z-10">
                                    {blog.category}
                                </div>

                                {/* ডার্ক ওভারলে (হোভার করলে গাঢ় হবে) */}
                                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors duration-500" />
                            </div>

                            {/* কন্টেন্ট সেকশন */}
                            <div className="p-6 flex flex-col flex-grow">
                                {/* মেটা ডেটা */}
                                <div className="flex items-center gap-4 text-xs text-stone-400 mb-3">
                                    <span className="flex items-center gap-1.5"><Calendar size={13} className="text-[#ce893b]" /> {blog.date}</span>
                                    <span className="flex items-center gap-1.5"><Clock size={13} className="text-[#ce893b]" /> {blog.readTime}</span>
                                </div>

                                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#ce893b] transition-colors leading-snug">
                                    {blog.title}
                                </h3>

                                <p className="text-sm text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-2">
                                    {blog.excerpt}
                                </p>

                                {/* Read More বাটন */}
                                <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
                                    <span className="text-sm font-bold text-white group-hover:text-[#ce893b] transition-colors">
                                        Read Article
                                    </span>
                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white group-hover:bg-[#ce893b] group-hover:text-black transition-all duration-300">
                                        <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

            </div>
        </section>
    );
}