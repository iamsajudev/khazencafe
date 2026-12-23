"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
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
import OptimizedImage from "@/components/ui/OptimizedImage";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";

gsap.registerPlugin(useGSAP);

const ITEMS_PER_PAGE = 8;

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
    variantId?: number;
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
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Tab slider scroll state
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const tabSliderRef = useRef<HTMLDivElement>(null);
    const menuSectionRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const lenis = useLenis();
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
            } catch (err: unknown) {
                if (active) {
                    setError(err instanceof Error ? err.message : "Failed to load menu items.");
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
                variantId: item.variants?.find((variant) => variant.in_stock !== false)?.id,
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

    // ক্যাটাগরি বা সার্চ পরিবর্তন হলে পেজ ১-এ রিসেট
    useEffect(() => {
        queueMicrotask(() => setCurrentPage(1));
    }, [activeCategory, searchQuery]);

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

    const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedItems = useMemo(() => {
        const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
        return filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredItems, safePage]);

    const goToPage = (page: number) => {
        const clamped = Math.max(1, Math.min(page, totalPages));
        setCurrentPage(clamped);

        requestAnimationFrame(() => {
            const targetEl = menuSectionRef.current;
            if (!targetEl) {
                if (lenis) {
                    lenis.scrollTo(0, { immediate: true });
                } else {
                    window.scrollTo({ top: 0, behavior: "auto" });
                }
                return;
            }

            const offsetTop =
                targetEl.getBoundingClientRect().top + window.scrollY - 100;

            if (lenis) {
                lenis.scrollTo(Math.max(0, offsetTop), { immediate: true });
            } else {
                window.scrollTo({
                    top: Math.max(0, offsetTop),
                    behavior: "auto",
                });
            }
        });
    };

    // GSAP অ্যানিমেশন: ফিল্টার, সার্চ বা পেজ পরিবর্তন হলে আইটেমগুলো অ্যানিমেট হবে
    useGSAP(
        () => {
            if (paginatedItems.length === 0) return;

            gsap.fromTo(
                ".menu-item",
                { y: 20, opacity: 0, scale: 0.96 },
                {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    duration: 0.45,
                    stagger: 0.04,
                    ease: "power3.out",
                    clearProps: "all",
                }
            );
        },
        {
            dependencies: [activeCategory, searchQuery, safePage, paginatedItems.length],
            scope: gridRef,
        }
    );

    const isInWishlist = (id: number) =>
        wishlistItems.some((item) => item.id === id);

    const startItemNum =
        filteredItems.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
    const endItemNum = Math.min(safePage * ITEMS_PER_PAGE, filteredItems.length);

    return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-stone-100 pb-24 transition-colors duration-300">
            <PageHeader
                title="Our Menu"
                subtitle="Explore our wide range of premium coffees, freshly baked pastries, and refreshing drinks."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Menu" }]}
                bgImage="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1920&auto=format&fit=crop"
            />

            <div
                ref={menuSectionRef}
                className="max-w-[1400px] mx-auto px-4 md:px-8 mt-12"
            >
                {/* ফিল্টার এবং সার্চ বার */}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-12 bg-white dark:bg-[#121212] p-4 rounded-2xl border border-stone-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300">
                    {/* স্লাইডার ক্যাটাগরি ট্যাব + লেফট/রাইট অ্যারো */}
                    <div className="relative flex items-center gap-2 w-full lg:flex-1 min-w-0">
                        <button
                            type="button"
                            onClick={() => slideTabs("left")}
                            disabled={!canScrollLeft}
                            aria-label="Scroll categories left"
                            className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${canScrollLeft
                                ? "bg-stone-100 dark:bg-white/5 border-stone-300 dark:border-white/15 text-stone-800 dark:text-white hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b]"
                                : "bg-stone-50 dark:bg-white/[0.02] border-stone-200 dark:border-white/5 text-stone-400 dark:text-stone-600 opacity-50 cursor-not-allowed"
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
                                        ? "bg-[#ce893b] text-black shadow-md"
                                        : "text-stone-700 hover:text-black hover:bg-stone-100 dark:text-stone-400 dark:hover:text-white dark:hover:bg-white/5"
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
                                ? "bg-stone-100 dark:bg-white/5 border-stone-300 dark:border-white/15 text-stone-800 dark:text-white hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b]"
                                : "bg-stone-50 dark:bg-white/[0.02] border-stone-200 dark:border-white/5 text-stone-400 dark:text-stone-600 opacity-50 cursor-not-allowed"
                                }`}
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>

                    {/* সার্চ বার */}
                    <div className="relative w-full lg:w-72 shrink-0">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                        />
                        <input
                            type="text"
                            placeholder="Search menu..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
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
                        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">
                            Unable to load menu
                        </h3>
                        <p className="text-stone-600 dark:text-stone-400">{error}</p>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="text-center py-24">
                        <h3 className="text-2xl font-bold text-stone-900 dark:text-white mb-2">
                            No items found
                        </h3>
                        <p className="text-stone-600 dark:text-stone-400 mb-6">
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
                    <>
                        <div
                            ref={gridRef}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                        >
                            {paginatedItems.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/product/${item.slug || item.id}`}
                                    className="menu-item group relative bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b]/60 shadow-sm hover:shadow-lg dark:shadow-none transition-all duration-500 flex flex-col"
                                >
                                    {/* ইমেজ */}
                                    <div className="relative h-60 overflow-hidden bg-stone-200 dark:bg-stone-900">
                                        <OptimizedImage
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                        />

                                        {/* ট্যাগ */}
                                        <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg z-10">
                                            {item.tag}
                                        </div>

                                        {/* রেটিং */}
                                        <div className="absolute top-4 right-4 bg-black/75 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/10 z-10">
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
                                                data-no-loader
                                                aria-label="Toggle wishlist"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    if (isInWishlist(item.id)) {
                                                        removeFromWishlist(item.id);
                                                    } else {
                                                        addToWishlist({
                                                            id: item.id,
                                                            variantId: item.variantId,
                                                            name: item.name,
                                                            category: item.category,
                                                            price: item.price,
                                                            image: item.image,
                                                            inStock: item.inStock,
                                                        });
                                                    }
                                                }}
                                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer shadow-md ${isInWishlist(item.id)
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
                                                data-no-loader
                                                aria-label="Quick view"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    openQuickView(item);
                                                }}
                                                className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#ce893b] flex items-center justify-center transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer shadow-md"
                                            >
                                                <Eye size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* কন্টেন্ট */}
                                    <div className="p-6 flex flex-col flex-grow">
                                        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2 group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors">
                                            {item.name}
                                        </h3>
                                        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-2">
                                            {item.description}
                                        </p>

                                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-stone-200 dark:border-white/10">
                                            <span className="text-2xl font-black text-stone-900 dark:text-white">
                                                {item.price}
                                            </span>
                                            <button
                                                type="button"
                                                data-no-loader
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    addToCart({
                                                        id: item.id,
                                                        variantId: item.variantId,
                                                        name: item.name,
                                                        price: item.priceNum,
                                                        image: item.image,
                                                    });
                                                    openCart();
                                                }}
                                                className="group/btn relative inline-flex items-center justify-center gap-2 px-4 py-2 bg-transparent border border-[#ce893b] text-[#b87328] dark:text-[#ce893b] text-xs font-bold uppercase tracking-wider overflow-hidden transition-colors duration-300 hover:text-black cursor-pointer rounded-lg"
                                            >
                                                <span className="absolute inset-0 bg-[#ce893b] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-300 ease-out" />
                                                <span className="relative z-10 flex items-center gap-1.5">
                                                    Add <Plus size={14} />
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* প্যাজিনেশন কন্ট্রোলস */}
                        {totalPages > 1 && (
                            <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-[#121212] px-6 py-4 rounded-2xl border border-stone-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300">
                                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                                    Showing{" "}
                                    <span className="font-bold text-stone-900 dark:text-white">
                                        {startItemNum}–{endItemNum}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-bold text-stone-900 dark:text-white">
                                        {filteredItems.length}
                                    </span>{" "}
                                    items
                                </p>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => goToPage(safePage - 1)}
                                        disabled={safePage === 1}
                                        aria-label="Previous page"
                                        className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${safePage === 1
                                            ? "border-stone-200 dark:border-white/5 text-stone-400 dark:text-stone-600 opacity-50 cursor-not-allowed"
                                            : "border-stone-300 dark:border-white/15 text-stone-800 dark:text-white hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b]"
                                            }`}
                                    >
                                        <ChevronLeft size={18} />
                                    </button>

                                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                                        (pageNum) => (
                                            <button
                                                type="button"
                                                key={pageNum}
                                                onClick={() => goToPage(pageNum)}
                                                className={`min-w-[40px] h-10 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${safePage === pageNum
                                                    ? "bg-[#ce893b] text-black shadow-md"
                                                    : "bg-stone-100 dark:bg-white/5 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-white/10"
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => goToPage(safePage + 1)}
                                        disabled={safePage === totalPages}
                                        aria-label="Next page"
                                        className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${safePage === totalPages
                                            ? "border-stone-200 dark:border-white/5 text-stone-400 dark:text-stone-600 opacity-50 cursor-not-allowed"
                                            : "border-stone-300 dark:border-white/15 text-stone-800 dark:text-white hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b]"
                                            }`}
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}