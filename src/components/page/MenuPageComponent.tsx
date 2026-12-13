"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
    Star,
    Plus,
    Heart,
    Eye,
    Search,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";

gsap.registerPlugin(useGSAP);

interface ApiVariant {
    id?: number;
    sku?: string;
    regular_price_minor?: number | string | null;
    sale_price_minor?: number | string | null;
    effective_price_minor?: number | string | null;
    in_stock?: boolean;
    image_url?: string | null;
}

interface ApiProduct {
    id: number;
    name: string;
    slug: string;
    short_description?: string | null;
    price_display?: string | null;
    primary_image?: string | null;
    primary_category_id?: number | null;
    category_slug?: string | null;
    category_name?: string | null;
    variants?: ApiVariant[];
    badges?: string[];
    is_featured?: boolean;
}

interface ApiCategory {
    id: number;
    name: string;
    slug: string;
}

interface MenuCardItem {
    id: number;
    name: string;
    slug: string;
    category: string;
    categoryId: number | null;
    categorySlug: string;
    description: string;
    price: string;
    priceNum: number;
    rating: string;
    image: string;
    tag: string;
    inStock: boolean;
}

const FALLBACK_MENU_IMAGE =
    "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=800&auto=format&fit=crop";

function getProductPriceNum(item: ApiProduct): number {
    const variant = item.variants?.[0];
    if (variant) {
        const raw =
            variant.effective_price_minor ??
            variant.sale_price_minor ??
            variant.regular_price_minor;
        if (raw !== null && raw !== undefined && raw !== "") {
            const parsed = Number(raw);
            if (!Number.isNaN(parsed)) return parsed;
        }
    }
    if (item.price_display) {
        const cleaned = parseFloat(
            String(item.price_display).replace(/[^0-9.]/g, "")
        );
        if (!Number.isNaN(cleaned)) return cleaned;
    }
    return 0;
}

function getProductImage(item: ApiProduct): string {
    return (
        item.primary_image ||
        item.variants?.[0]?.image_url ||
        FALLBACK_MENU_IMAGE
    );
}

function getProductTag(item: ApiProduct): string {
    if (Array.isArray(item.badges) && item.badges.length > 0) {
        return String(item.badges[0]);
    }
    if (item.is_featured) return "Featured";
    return "Fresh";
}

export default function MenuPageComponent() {
    const [rawProducts, setRawProducts] = useState<ApiProduct[]>([]);
    const [categories, setCategories] = useState<ApiCategory[]>([]);
    const [activeCategory, setActiveCategory] = useState<string>("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Tab slider scroll state
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const tabSliderRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const { addToCart, openCart } = useCartStore();
    const { addToWishlist, removeFromWishlist, wishlistItems } =
        useWishlistStore();
    const { openQuickView } = useQuickViewStore();

    useEffect(() => {
        let active = true;

        const loadMenuData = async () => {
            try {
                setIsLoading(true);
                setError("");

                const [prodRes, catRes] = await Promise.all([
                    fetch("/api/products?all=true", { cache: "no-store" }),
                    fetch("/api/storefront/categories", { cache: "no-store" }),
                ]);

                if (!prodRes.ok) {
                    throw new Error(`Failed to load menu (${prodRes.status})`);
                }

                const prodJson = await prodRes.json();
                const catJson = catRes.ok ? await catRes.json() : [];

                if (!active) return;

                const prodList: ApiProduct[] = Array.isArray(prodJson)
                    ? prodJson
                    : Array.isArray(prodJson?.data)
                        ? prodJson.data
                        : [];

                const catList: ApiCategory[] = Array.isArray(catJson)
                    ? catJson
                    : Array.isArray(catJson?.data)
                        ? catJson.data
                        : [];

                setRawProducts(prodList);
                setCategories(catList);
            } catch (err: any) {
                if (active) {
                    setError(err?.message || "Failed to load menu items.");
                }
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        };

        loadMenuData();
        return () => {
            active = false;
        };
    }, []);

    const menuItems: MenuCardItem[] = useMemo(() => {
        return rawProducts.map((item) => {
            const catId =
                item.primary_category_id !== null &&
                    item.primary_category_id !== undefined
                    ? Number(item.primary_category_id)
                    : null;

            const matchedCat = categories.find((c) => Number(c.id) === catId);
            const categorySlug =
                item.category_slug?.toLowerCase() ||
                matchedCat?.slug?.toLowerCase() ||
                "";
            const categoryName =
                item.category_name || matchedCat?.name || categorySlug || "Menu";

            const priceNum = getProductPriceNum(item);
            const image = getProductImage(item);
            const tag = getProductTag(item);
            const inStock =
                Array.isArray(item.variants) && item.variants.length > 0
                    ? item.variants.some((v) => v.in_stock !== false)
                    : true;

            return {
                id: item.id,
                name: item.name,
                slug: item.slug,
                category: categoryName,
                categoryId: catId,
                categorySlug,
                description:
                    item.short_description?.trim() ||
                    "Handcrafted fresh at Khazen Cafe.",
                price: `$${priceNum.toFixed(2)}`,
                priceNum,
                rating: "4.9",
                image,
                tag,
                inStock,
            };
        });
    }, [rawProducts, categories]);

    const categoryTabs = useMemo(() => {
        const tabs: { key: string; label: string; id: number | null }[] = [
            { key: "all", label: "ALL", id: null },
        ];

        for (const cat of categories) {
            const key = (cat.slug || cat.name).toLowerCase();
            if (!tabs.some((t) => t.key === key)) {
                tabs.push({
                    key,
                    label: cat.name,
                    id: Number(cat.id),
                });
            }
        }

        return tabs;
    }, [categories]);

    const updateTabScrollButtons = useCallback(() => {
        const el = tabSliderRef.current;
        if (!el) return;
        setCanScrollLeft(el.scrollLeft > 4);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        updateTabScrollButtons();
        window.addEventListener("resize", updateTabScrollButtons);
        return () => window.removeEventListener("resize", updateTabScrollButtons);
    }, [categoryTabs, updateTabScrollButtons]);

    const slideTabs = (direction: "left" | "right") => {
        const el = tabSliderRef.current;
        if (!el) return;
        const distance = Math.max(220, Math.round(el.clientWidth * 0.6));
        el.scrollBy({
            left: direction === "left" ? -distance : distance,
            behavior: "smooth",
        });
    };

    // ফিল্টারিং লজিক
    const filteredItems = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        const selectedTab = categoryTabs.find((t) => t.key === activeCategory);

        return menuItems.filter((item) => {
            const matchesCategory =
                activeCategory === "all" ||
                item.categorySlug === activeCategory ||
                (selectedTab?.id !== null &&
                    selectedTab?.id !== undefined &&
                    item.categoryId === selectedTab.id);

            const matchesSearch =
                !query ||
                item.name.toLowerCase().includes(query) ||
                item.description.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;
        });
    }, [menuItems, categoryTabs, activeCategory, searchQuery]);

    // GSAP অ্যানিমেশন: ফিল্টার বা সার্চ পরিবর্তন হলে আইটেমগুলো আনিমেট হবে
    useGSAP(
        () => {
            if (filteredItems.length === 0) return;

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
        },
        {
            dependencies: [activeCategory, searchQuery, filteredItems.length],
            scope: gridRef,
        }
    );

    const isInWishlist = (id: number) =>
        wishlistItems.some((item) => item.id === id);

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
                    {/* স্লাইডার ক্যাটাগরি ট্যাব + লেফট/রাইট অ্যারো */}
                    <div className="relative flex items-center gap-2 w-full lg:flex-1 min-w-0">
                        <button
                            type="button"
                            onClick={() => slideTabs("left")}
                            disabled={!canScrollLeft}
                            aria-label="Scroll categories left"
                            className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${canScrollLeft
                                    ? "bg-white/5 border-white/15 text-white hover:border-[#ce893b] hover:text-[#ce893b]"
                                    : "bg-white/[0.02] border-white/5 text-stone-600 opacity-50 cursor-not-allowed"
                                }`}
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <div
                            ref={tabSliderRef}
                            onScroll={updateTabScrollButtons}
                            className="flex items-center gap-2 overflow-x-auto scroll-smooth py-1 px-1 flex-1 min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {categoryTabs.map((tab) => (
                                <button
                                    type="button"
                                    key={tab.key}
                                    onClick={(e) => {
                                        setActiveCategory(tab.key);
                                        e.currentTarget.scrollIntoView({
                                            behavior: "smooth",
                                            inline: "center",
                                            block: "nearest",
                                        });
                                    }}
                                    className={`shrink-0 whitespace-nowrap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${activeCategory === tab.key
                                            ? "bg-[#ce893b] text-black shadow-lg"
                                            : "text-stone-400 hover:text-white hover:bg-white/5"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => slideTabs("right")}
                            disabled={!canScrollRight}
                            aria-label="Scroll categories right"
                            className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${canScrollRight
                                    ? "bg-white/5 border-white/15 text-white hover:border-[#ce893b] hover:text-[#ce893b]"
                                    : "bg-white/[0.02] border-white/5 text-stone-600 opacity-50 cursor-not-allowed"
                                }`}
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>

                    {/* সার্চ বার */}
                    <div className="relative w-full lg:w-72 shrink-0">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500"
                        />
                        <input
                            type="text"
                            placeholder="Search menu..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                        />
                    </div>
                </div>

                {/* লোডিং / এরর / মেনু গ্রিড */}
                {isLoading ? (
                    <div className="text-center py-24">
                        <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin mx-auto" />
                    </div>
                ) : error ? (
                    <div className="text-center py-24">
                        <h3 className="text-xl font-bold text-white mb-2">
                            Unable to load menu
                        </h3>
                        <p className="text-stone-400">{error}</p>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="text-center py-24">
                        <h3 className="text-2xl font-bold text-white mb-2">
                            No items found
                        </h3>
                        <p className="text-stone-400 mb-6">
                            Try searching with a different keyword or category.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setActiveCategory("all");
                                setSearchQuery("");
                            }}
                            className="px-5 py-2.5 rounded-xl bg-[#ce893b] text-black text-xs font-bold uppercase tracking-wider cursor-pointer"
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div
                        ref={gridRef}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        {filteredItems.map((item) => (
                            <div
                                key={item.id}
                                className="menu-item group relative bg-[#121212] border border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b]/50 transition-colors duration-500 flex flex-col"
                            >
                                {/* ইমেজ */}
                                <div className="relative h-60 overflow-hidden">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                    />

                                    {/* ট্যাগ */}
                                    <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg z-10">
                                        {item.tag}
                                    </div>

                                    {/* রেটিং */}
                                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/10 z-10">
                                        <Star
                                            size={12}
                                            className="text-[#ce893b] fill-[#ce893b]"
                                        />
                                        {item.rating}
                                    </div>

                                    {/* হোভার অ্যাকশন (Heart & Quick View) */}
                                    <div className="absolute top-14 right-4 flex flex-col gap-2 z-20">
                                        <button
                                            type="button"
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
                                                        inStock: item.inStock,
                                                    });
                                                }
                                            }}
                                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer ${isInWishlist(item.id)
                                                    ? "bg-[#ce893b] text-black"
                                                    : "bg-white text-black hover:bg-[#ce893b]"
                                                }`}
                                        >
                                            <Heart
                                                size={16}
                                                fill={isInWishlist(item.id) ? "currentColor" : "none"}
                                            />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openQuickView(item)}
                                            className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#ce893b] flex items-center justify-center transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer"
                                        >
                                            <Eye size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* কন্টেন্ট */}
                                <div className="p-6 flex flex-col flex-grow">
                                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#ce893b] transition-colors">
                                        {item.name}
                                    </h3>
                                    <p className="text-sm text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-2">
                                        {item.description}
                                    </p>

                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                                        <span className="text-2xl font-black text-white">
                                            {item.price}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                addToCart({
                                                    id: item.id,
                                                    name: item.name,
                                                    price: item.priceNum,
                                                    image: item.image,
                                                });
                                                openCart();
                                            }}
                                            className="group/btn relative inline-flex items-center justify-center gap-2 px-4 py-2 bg-transparent border border-[#ce893b] text-[#ce893b] text-xs font-bold uppercase tracking-wider overflow-hidden transition-colors duration-300 hover:text-black cursor-pointer rounded-lg"
                                        >
                                            <span className="absolute inset-0 bg-[#ce893b] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-300 ease-out" />
                                            <span className="relative z-10 flex items-center gap-1.5">
                                                Add <Plus size={14} />
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}