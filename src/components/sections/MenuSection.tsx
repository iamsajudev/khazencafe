"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Star } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface MenuCardItem {
    id: number | string;
    name: string;
    description: string;
    price: string;
    rating: string;
    image: string;
    categoryKey: string;
    categoryId: number | null;
}

interface ApiVariant {
    regular_price_minor?: number | string | null;
    sale_price_minor?: number | string | null;
    effective_price_minor?: number | string | null;
    image_url?: string | null;
}

interface ApiProduct {
    id: number;
    name: string;
    short_description?: string | null;
    price_display?: string | null;
    primary_image?: string | null;
    primary_category_id?: number | null;
    category_slug?: string | null;
    category_name?: string | null;
    variants?: ApiVariant[];
}

interface ApiCategory {
    id: number;
    name: string;
    slug: string;
}

interface CategoryTab {
    key: string;
    label: string;
    id: number | null;
}

const FALLBACK_MENU_DATA: Record<string, MenuCardItem[]> = {
    coffee: [
        {
            id: 1,
            name: "Espresso Macchiato",
            description: "Rich espresso topped with a dollop of steamed milk foam.",
            price: "$3.50",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=600&auto=format&fit=crop",
            categoryKey: "coffee",
            categoryId: null,
        },
        {
            id: 2,
            name: "Cappuccino",
            description: "Equal parts espresso, steamed milk, and velvety milk foam.",
            price: "$4.00",
            rating: "4.9",
            image: "https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=600&auto=format&fit=crop",
            categoryKey: "coffee",
            categoryId: null,
        },
        {
            id: 3,
            name: "Flat White",
            description: "Smooth espresso with a thin layer of micro-foamed milk.",
            price: "$4.20",
            rating: "4.7",
            image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=600&auto=format&fit=crop",
            categoryKey: "coffee",
            categoryId: null,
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
            categoryKey: "bakery",
            categoryId: null,
        },
        {
            id: 5,
            name: "Chocolate Muffin",
            description: "Rich chocolate muffin with melting chocolate chips.",
            price: "$3.50",
            rating: "4.6",
            image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?q=80&w=600&auto=format&fit=crop",
            categoryKey: "bakery",
            categoryId: null,
        },
        {
            id: 6,
            name: "Almond Danish",
            description: "Sweet pastry filled with almond paste and topped with flakes.",
            price: "$4.00",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
            categoryKey: "bakery",
            categoryId: null,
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
            categoryKey: "drinks",
            categoryId: null,
        },
        {
            id: 8,
            name: "Fresh Lemonade",
            description: "Freshly squeezed lemons with a hint of mint.",
            price: "$3.50",
            rating: "4.5",
            image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=600&auto=format&fit=crop",
            categoryKey: "drinks",
            categoryId: null,
        },
        {
            id: 9,
            name: "Berry Smoothie",
            description: "Mixed berries blended with yogurt and ice.",
            price: "$5.50",
            rating: "4.8",
            image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?q=80&w=600&auto=format&fit=crop",
            categoryKey: "drinks",
            categoryId: null,
        },
    ],
};

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=600&auto=format&fit=crop";

function formatProductPrice(item: ApiProduct): string {
    const variant = item.variants?.[0];
    if (variant) {
        const raw =
            variant.effective_price_minor ??
            variant.sale_price_minor ??
            variant.regular_price_minor;
        if (raw !== null && raw !== undefined && raw !== "") {
            const num = Number(raw);
            if (!Number.isNaN(num)) return `$${num.toFixed(2)}`;
        }
    }
    if (item.price_display) {
        const cleaned = parseFloat(String(item.price_display).replace(/[^0-9.]/g, ""));
        if (!Number.isNaN(cleaned)) return `$${cleaned.toFixed(2)}`;
        return String(item.price_display);
    }
    return "$0.00";
}

export default function MenuSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const [rawProducts, setRawProducts] = useState<ApiProduct[]>([]);
    const [rawCategories, setRawCategories] = useState<ApiCategory[]>([]);
    const [activeTab, setActiveTab] = useState<string>("coffee");
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        let active = true;

        const loadMenuPreview = async () => {
            try {
                const [prodRes, catRes] = await Promise.all([
                    fetch("/api/products?all=true", { cache: "no-store" }),
                    fetch("/api/storefront/categories", { cache: "no-store" }),
                ]);

                const prodJson = prodRes.ok ? await prodRes.json() : [];
                const catJson = catRes.ok ? await catRes.json() : [];

                if (!active) return;

                const prods: ApiProduct[] = Array.isArray(prodJson)
                    ? prodJson
                    : Array.isArray(prodJson?.data)
                        ? prodJson.data
                        : [];

                const cats: ApiCategory[] = Array.isArray(catJson)
                    ? catJson
                    : Array.isArray(catJson?.data)
                        ? catJson.data
                        : [];

                setRawProducts(prods);
                setRawCategories(cats);
            } catch (err) {
                console.error("MenuSection fetch error:", err);
            } finally {
                if (active) setIsLoaded(true);
            }
        };

        loadMenuPreview();
        return () => {
            active = false;
        };
    }, []);

    const tabs: CategoryTab[] = useMemo(() => {
        if (rawCategories.length > 0) {
            return rawCategories.slice(0, 5).map((cat) => ({
                key: (cat.slug || cat.name).toLowerCase(),
                label: cat.name,
                id: Number(cat.id),
            }));
        }
        return [
            { key: "coffee", label: "Coffee", id: null },
            { key: "bakery", label: "Bakery", id: null },
            { key: "drinks", label: "Drinks", id: null },
        ];
    }, [rawCategories]);

    useEffect(() => {
        if (tabs.length > 0 && !tabs.some((t) => t.key === activeTab)) {
            queueMicrotask(() => setActiveTab(tabs[0].key));
        }
    }, [tabs, activeTab]);

    const itemsByCategory = useMemo(() => {
        if (rawProducts.length === 0) {
            return FALLBACK_MENU_DATA;
        }

        const grouped: Record<string, MenuCardItem[]> = {};
        for (const tab of tabs) {
            grouped[tab.key] = [];
        }

        for (const prod of rawProducts) {
            const prodCatId =
                prod.primary_category_id !== null && prod.primary_category_id !== undefined
                    ? Number(prod.primary_category_id)
                    : null;
            const prodSlug = (prod.category_slug || "").toLowerCase();

            const matchedTab = tabs.find(
                (t) =>
                    (t.id !== null && prodCatId !== null && t.id === prodCatId) ||
                    (Boolean(prodSlug) && t.key === prodSlug)
            );

            const targetKey = matchedTab?.key || tabs[0]?.key || "coffee";
            if (!grouped[targetKey]) grouped[targetKey] = [];

            if (grouped[targetKey].length < 6) {
                grouped[targetKey].push({
                    id: prod.id,
                    name: prod.name,
                    description:
                        prod.short_description?.trim() ||
                        "Handcrafted fresh at Khazen Cafe.",
                    price: formatProductPrice(prod),
                    rating: "4.9",
                    image:
                        prod.primary_image ||
                        prod.variants?.[0]?.image_url ||
                        FALLBACK_IMAGE,
                    categoryKey: targetKey,
                    categoryId: prodCatId,
                });
            }
        }

        return grouped;
    }, [rawProducts, tabs]);

    const activeItems = itemsByCategory[activeTab] || [];

    useEffect(() => {
        if (!isLoaded) return;
        const raf = requestAnimationFrame(() => {
            ScrollTrigger.refresh();
        });
        return () => cancelAnimationFrame(raf);
    }, [isLoaded, activeTab, activeItems.length]);

    // ট্যাব চেঞ্জ হলে আইটেম অ্যানিমেশন
    useGSAP(
        () => {
            if (activeItems.length === 0) return;
            gsap.fromTo(
                ".menu-item",
                { y: 24, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.55,
                    stagger: 0.08,
                    ease: "power3.out",
                    clearProps: "all",
                }
            );
        },
        { dependencies: [activeTab, activeItems.length], scope: gridRef }
    );

    // সেকশন এন্ট্রি অ্যানিমেশন
    useGSAP(
        () => {
            if (!sectionRef.current) return;
            gsap.fromTo(
                ".menu-header",
                { y: 24, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.7,
                    ease: "power3.out",
                    clearProps: "all",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 88%",
                        once: true,
                    },
                }
            );
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white py-24 px-4 md:px-8 border-t border-stone-200/80 dark:border-white/5 overflow-hidden transition-colors duration-300"
        >
            <div className="max-w-[1300px] mx-auto z-10 relative">
                {/* সেকশন হেডার */}
                <div className="menu-header flex flex-col items-center text-center mb-12">
                    <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
                        Taste The Difference
                    </p>
                    <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight mb-8">
                        Our{" "}
                        <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                            Menu
                        </span>
                    </h2>

                    {/* ট্যাব বাটন */}
                    <div className="flex flex-wrap justify-center gap-2 md:gap-3 bg-white dark:bg-[#121212] p-2 rounded-full border border-stone-200 dark:border-white/10 shadow-xs dark:shadow-none transition-colors duration-300">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key)}
                                className={`px-6 py-2.5 rounded-full text-sm font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${activeTab === tab.key
                                        ? "bg-[#ce893b] text-black shadow-md"
                                        : "text-stone-700 hover:text-stone-950 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-white dark:hover:bg-white/5"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* মেনু গ্রিড */}
                <div
                    ref={gridRef}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {activeItems.map((item) => (
                        <div
                            key={item.id}
                            className="menu-item group flex items-start gap-4 p-4 rounded-2xl bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 hover:border-[#ce893b]/50 transition-all duration-300 shadow-xs hover:shadow-[0_10px_40px_rgba(206,137,59,0.12)]"
                        >
                            {/* ছোট গোলাকার ইমেজ */}
                            <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden shrink-0 border-2 border-stone-200 dark:border-white/10 group-hover:border-[#ce893b] transition-colors duration-300 bg-stone-100 dark:bg-stone-900">
                                <OptimizedImage
                                    fill
                                    sizes="96px"
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            </div>

                            {/* কন্টেন্ট */}
                            <div className="flex-grow pt-1">
                                <div className="flex justify-between items-start gap-2 mb-1">
                                    <h3 className="text-lg font-bold text-stone-900 dark:text-white group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors">
                                        {item.name}
                                    </h3>
                                    <span className="text-lg font-black text-[#b87328] dark:text-[#ce893b] shrink-0">
                                        {item.price}
                                    </span>
                                </div>
                                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed mb-2 line-clamp-2">
                                    {item.description}
                                </p>
                                <div className="flex items-center gap-1">
                                    <Star
                                        size={12}
                                        className="text-[#ce893b] fill-[#ce893b]"
                                    />
                                    <span className="text-xs text-stone-500 font-medium">
                                        {item.rating}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}