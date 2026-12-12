"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Star } from "lucide-react";

const MENU_DATA = {
    coffee: [
        {
            id: 1,
            name: "Espresso Macchiato",
            description: "Rich espresso topped with a dollop of steamed milk foam.",
            price: "$3.50",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=600&auto=format&fit=crop",
        },
        {
            id: 2,
            name: "Cappuccino",
            description: "Equal parts espresso, steamed milk, and velvety milk foam.",
            price: "$4.00",
            rating: "4.9",
            image: "https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=600&auto=format&fit=crop",
        },
        {
            id: 3,
            name: "Flat White",
            description: "Smooth espresso with a thin layer of micro-foamed milk.",
            price: "$4.20",
            rating: "4.7",
            image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=600&auto=format&fit=crop",
        },
    ],
    bakery: [
        {
            id: 4,
            name: "Butter Croissant",
            description: "Classic French pastry, flaky and golden brown.",
            price: "$3.00",
            rating: "4.9",
            image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&auto=format&fit=crop",
        },
        {
            id: 5,
            name: "Chocolate Muffin",
            description: "Rich chocolate muffin with melting chocolate chips.",
            price: "$3.50",
            rating: "4.6",
            image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?q=80&w=600&auto=format&fit=crop",
        },
        {
            id: 6,
            name: "Almond Danish",
            description: "Sweet pastry filled with almond paste and topped with flakes.",
            price: "$4.00",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
        },
    ],
    drinks: [
        {
            id: 7,
            name: "Iced Matcha Latte",
            description: "Premium matcha green tea with cold milk and honey.",
            price: "$5.00",
            rating: "4.7",
            image: "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?q=80&w=600&auto=format&fit=crop",
        },
        {
            id: 8,
            name: "Fresh Lemonade",
            description: "Freshly squeezed lemons with a hint of mint.",
            price: "$3.50",
            rating: "4.5",
            image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=600&auto=format&fit=crop",
        },
        {
            id: 9,
            name: "Berry Smoothie",
            description: "Mixed berries blended with yogurt and ice.",
            price: "$5.50",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?q=80&w=600&auto=format&fit=crop",
        },
    ],
};

type CategoryType = "coffee" | "bakery" | "drinks";

export default function MenuSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const [activeTab, setActiveTab] = useState<CategoryType>("coffee");

    const activeItems = MENU_DATA[activeTab];

    // ট্যাব চেঞ্জ হলে আইটেম অ্যানিমেশন
    useGSAP(
        () => {
            gsap.fromTo(
                ".menu-item",
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out", clearProps: "all" }
            );
        },
        { dependencies: [activeTab], scope: gridRef }
    );

    // সেকশন এন্ট্রি অ্যানিমেশন
    useGSAP(
        () => {
            gsap.from(".menu-header", {
                y: 30,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 85%",
                },
            });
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
                <div className="menu-header flex flex-col items-center text-center mb-12">
                    <p className="text-[#c8a951] text-xs font-bold tracking-[0.2em] uppercase mb-3">
                        Taste The Difference
                    </p>
                    <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-8">
                        Our <span className="text-[#c8a951] italic font-serif">Menu</span>
                    </h2>

                    {/* ট্যাব বাটন */}
                    <div className="flex flex-wrap justify-center gap-2 md:gap-4 bg-[#121212] p-2 rounded-full border border-white/10">
                        {(["coffee", "bakery", "drinks"] as CategoryType[]).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-2.5 rounded-full text-sm font-bold uppercase tracking-wider transition-all duration-300 ${activeTab === tab
                                        ? "bg-[#c8a951] text-black shadow-lg"
                                        : "text-stone-400 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* মেনু গ্রিড */}
                <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeItems.map((item) => (
                        <div
                            key={item.id}
                            className="menu-item group flex items-start gap-4 p-4 rounded-2xl bg-[#121212] border border-white/5 hover:border-[#c8a951]/40 transition-all duration-300 hover:shadow-[0_10px_40px_rgba(200,169,81,0.1)]"
                        >
                            {/* ছোট গোলাকার ইমেজ */}
                            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden shrink-0 border-2 border-white/10 group-hover:border-[#c8a951] transition-colors duration-300">
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            </div>

                            {/* কন্টেন্ট */}
                            <div className="flex-grow pt-1">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="text-lg font-bold text-white group-hover:text-[#c8a951] transition-colors">
                                        {item.name}
                                    </h3>
                                    <span className="text-lg font-black text-[#c8a951]">{item.price}</span>
                                </div>
                                <p className="text-xs text-stone-400 leading-relaxed mb-2 line-clamp-2">
                                    {item.description}
                                </p>
                                <div className="flex items-center gap-1">
                                    <Star size={12} className="text-[#c8a951] fill-[#c8a951]" />
                                    <span className="text-xs text-stone-500 font-medium">{item.rating}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}