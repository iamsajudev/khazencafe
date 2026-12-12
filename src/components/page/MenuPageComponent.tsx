"use client";

import { useState, useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Star, Plus, Heart, Eye, Search } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";

gsap.registerPlugin(useGSAP);

// আপনার সমস্ত মেনু আইটেমের ডাটা
const ALL_MENU_ITEMS = [
    // Coffee
    { id: 1, name: "Espresso Macchiato", category: "coffee", description: "Rich espresso topped with steamed milk foam.", price: "$3.50", priceNum: 3.50, rating: "4.8", image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=800&auto=format&fit=crop", tag: "Popular" },
    { id: 2, name: "Caramel Macchiato", category: "coffee", description: "Espresso with steamed milk, vanilla syrup, and caramel.", price: "$4.50", priceNum: 4.50, rating: "4.9", image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=800&auto=format&fit=crop", tag: "Best Seller" },
    { id: 3, name: "Cappuccino", category: "coffee", description: "Equal parts espresso, steamed milk, and velvety foam.", price: "$4.00", priceNum: 4.00, rating: "4.9", image: "https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=800&auto=format&fit=crop", tag: "Classic" },
    { id: 4, name: "Classic Cold Brew", category: "coffee", description: "Steeped for 18 hours for a smooth, rich flavor.", price: "$4.00", priceNum: 4.00, rating: "4.9", image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=800&auto=format&fit=crop", tag: "Popular" },

    // Bakery
    { id: 5, name: "Artisan Croissant", category: "bakery", description: "Flaky, buttery pastry baked fresh every morning.", price: "$3.20", priceNum: 3.20, rating: "4.8", image: "https://images.unsplash.com/photo-1549903072-7e6e0bedb7fb?q=80&w=800&auto=format&fit=crop", tag: "Fresh" },
    { id: 6, name: "Chocolate Muffin", category: "bakery", description: "Rich chocolate muffin with melting chocolate chips.", price: "$3.50", priceNum: 3.50, rating: "4.6", image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?q=80&w=800&auto=format&fit=crop", tag: "Sweet" },
    { id: 7, name: "Almond Danish", category: "bakery", description: "Sweet pastry filled with almond paste.", price: "$4.00", priceNum: 4.00, rating: "4.8", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop", tag: "Premium" },
    { id: 8, name: "Blueberry Muffin", category: "bakery", description: "Soft muffin loaded with fresh blueberries.", price: "$3.80", priceNum: 3.80, rating: "4.7", image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?q=80&w=800&auto=format&fit=crop", tag: "Fruity" },

    // Drinks
    { id: 9, name: "Iced Matcha Latte", category: "drinks", description: "Premium matcha whisked with cold milk and honey.", price: "$5.00", priceNum: 5.00, rating: "4.7", image: "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?q=80&w=800&auto=format&fit=crop", tag: "Vegan" },
    { id: 10, name: "Fresh Lemonade", category: "drinks", description: "Freshly squeezed lemons with a hint of mint.", price: "$3.50", priceNum: 3.50, rating: "4.5", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=800&auto=format&fit=crop", tag: "Refreshing" },
    { id: 11, name: "Berry Smoothie", category: "drinks", description: "Mixed berries blended with yogurt and ice.", price: "$5.50", priceNum: 5.50, rating: "4.8", image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?q=80&w=800&auto=format&fit=crop", tag: "Healthy" },
    { id: 12, name: "Hot Chocolate", category: "drinks", description: "Rich and creamy hot chocolate with whipped cream.", price: "$4.50", priceNum: 4.50, rating: "4.9", image: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?q=80&w=800&auto=format&fit=crop", tag: "Cozy" },
];

const CATEGORIES = ["all", "coffee", "bakery", "drinks"];

export default function MenuPageComponent() {
    const [activeCategory, setActiveCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const gridRef = useRef<HTMLDivElement>(null);

    const { addToCart, openCart } = useCartStore();
    const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();
    const { openQuickView } = useQuickViewStore();

    // ফিল্টারিং লজিক
    const filteredItems = useMemo(() => {
        return ALL_MENU_ITEMS.filter((item) => {
            const matchesCategory = activeCategory === "all" || item.category === activeCategory;
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [activeCategory, searchQuery]);

    // GSAP অ্যানিমেশন: ফিল্টার বা সার্চ পরিবর্তন হলে আইটেমগুলো আনিমেট হবে
    useGSAP(() => {
        gsap.fromTo(
            ".menu-item",
            { y: 20, opacity: 0, scale: 0.95 },
            {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.5,
                stagger: 0.05,
                ease: "power3.out",
                clearProps: "all",
            }
        );
    }, { dependencies: [activeCategory, searchQuery], scope: gridRef });

    const isInWishlist = (id: number) => wishlistItems.some((item) => item.id === id);

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-24">
            <PageHeader
                title="Our Menu"
                subtitle="Explore our wide range of premium coffees, freshly baked pastries, and refreshing drinks."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Menu" }]}
                bgImage="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1400px] mx-auto px-4 md:px-8 mt-12">

                {/* ফিল্টার এবং সার্চ বার */}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-12 bg-[#121212] p-4 rounded-2xl border border-white/5">

                    {/* ক্যাটাগরি ট্যাব */}
                    <div className="flex flex-wrap justify-center gap-2 w-full lg:w-auto">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300 ${activeCategory === cat
                                        ? "bg-[#c8a951] text-black shadow-lg"
                                        : "text-stone-400 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* সার্চ বার */}
                    <div className="relative w-full lg:w-72">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                        <input
                            type="text"
                            placeholder="Search menu..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#c8a951] transition-colors"
                        />
                    </div>
                </div>

                {/* মেনু গ্রিড */}
                <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredItems.map((item) => (
                        <div
                            key={item.id}
                            className="menu-item group relative bg-[#121212] border border-white/10 rounded-2xl overflow-hidden hover:border-[#c8a951]/50 transition-colors duration-500 flex flex-col"
                        >
                            {/* ইমেজ */}
                            <div className="relative h-60 overflow-hidden">
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />

                                {/* ট্যাগ */}
                                <div className="absolute top-4 left-4 bg-[#c8a951] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg z-10">
                                    {item.tag}
                                </div>

                                {/* রেটিং */}
                                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/10 z-10">
                                    <Star size={12} className="text-[#c8a951] fill-[#c8a951]" />
                                    {item.rating}
                                </div>

                                {/* হোভার অ্যাকশন (Heart & Quick View) */}
                                <div className="absolute top-14 right-4 flex flex-col gap-2 z-20">
                                    <button
                                        onClick={() => {
                                            if (isInWishlist(item.id)) {
                                                removeFromWishlist(item.id);
                                            } else {
                                                addToWishlist({
                                                    id: item.id,
                                                    name: item.name,
                                                    category: item.category,
                                                    price: item.price,
                                                    image: item.image,
                                                    inStock: true,
                                                });
                                            }
                                        }}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 ${isInWishlist(item.id) ? "bg-[#c8a951] text-black" : "bg-white text-black hover:bg-[#c8a951]"
                                            }`}
                                    >
                                        <Heart size={16} fill={isInWishlist(item.id) ? "currentColor" : "none"} />
                                    </button>
                                    <button
                                        onClick={() => openQuickView(item)}
                                        className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#c8a951] flex items-center justify-center transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                                    >
                                        <Eye size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* কন্টেন্ট */}
                            <div className="p-6 flex flex-col flex-grow">
                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#c8a951] transition-colors">
                                    {item.name}
                                </h3>
                                <p className="text-sm text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-2">
                                    {item.description}
                                </p>

                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                                    <span className="text-2xl font-black text-white">{item.price}</span>
                                    <button
                                        onClick={() => {
                                            addToCart({
                                                id: item.id,
                                                name: item.name,
                                                price: item.priceNum,
                                                image: item.image,
                                            });
                                            openCart();
                                        }}
                                        className="group/btn relative inline-flex items-center justify-center gap-2 px-4 py-2 bg-transparent border border-[#c8a951] text-[#c8a951] text-xs font-bold uppercase tracking-wider overflow-hidden transition-colors duration-300 hover:text-black cursor-pointer rounded-lg"
                                    >
                                        <span className="absolute inset-0 bg-[#c8a951] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-300 ease-out"></span>
                                        <span className="relative z-10 flex items-center gap-1.5">
                                            Add <Plus size={14} />
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* কোনো আইটেম না পাওয়া গেলে */}
                {filteredItems.length === 0 && (
                    <div className="text-center py-24">
                        <h3 className="text-2xl font-bold text-white mb-2">No items found</h3>
                        <p className="text-stone-400">Try searching with a different keyword or category.</p>
                    </div>
                )}

            </div>
        </div>
    );
}