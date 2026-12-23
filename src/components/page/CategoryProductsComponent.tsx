"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
    Star,
    Plus,
    Heart,
    Eye,
    Search,
    ArrowLeft,
    SlidersHorizontal,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import OptimizedImage from "@/components/ui/OptimizedImage";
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
    category_id?: number | null;
    primary_category_slug?: string | null;
    category_slug?: string | null;
    category_name?: string | null;
    category?: { id?: number; name?: string; slug?: string } | null;
    category_ids?: Array<number | string>;
    categories?: Array<{ id?: number; name?: string; slug?: string }>;
    brand_id?: number | null;
    brand?: { id?: number; name?: string; slug?: string } | null;
    variants?: ApiVariant[];
    badges?: string[];
    is_featured?: boolean;
}

interface ApiCategory {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    image_url?: string | null;
    image?: string | null;
}

interface ApiBrand {
    id: number;
    name: string;
    slug: string;
}

interface DisplayProduct {
    id: number;
    variantId?: number;
    name: string;
    slug: string;
    categoryName: string;
    brandId: number | null;
    brandName: string;
    description: string;
    price: string;
    priceNum: number;
    rating: string;
    image: string;
    tag: string;
    inStock: boolean;
}

const FALLBACK_PRODUCT_IMAGE =
    "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop";

const FALLBACK_HEADER_IMAGE =
    "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1920&auto=format&fit=crop";

const inFlightRequests = new Map<string, Promise<unknown>>();
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();

async function fetchJsonDeduped(url: string, ttlMs = 30000): Promise<unknown> {
    const now = Date.now();
    const cached = responseCache.get(url);
    if (cached && cached.expiresAt > now) {
        return cached.data;
    }

    const existing = inFlightRequests.get(url);
    if (existing) {
        return existing;
    }

    const promise = (async () => {
        try {
            const res = await fetch(url, { cache: "no-store" });
            if (!res.ok) return null;
            const json = await res.json();
            if (json !== null && json !== undefined) {
                responseCache.set(url, { data: json, expiresAt: Date.now() + ttlMs });
            }
            return json;
        } catch {
            return null;
        } finally {
            inFlightRequests.delete(url);
        }
    })();

    inFlightRequests.set(url, promise);
    return promise;
}

function extractList<T>(payload: unknown): T[] {
    if (Array.isArray(payload)) return payload;
    if (typeof payload === "object" && payload !== null) {
        const record = payload as Record<string, unknown>;
        if (Array.isArray(record.data)) return record.data as T[];
        if (Array.isArray(record.products)) return record.products as T[];
    }
    return [];
}

function normalizeSlug(val: string): string {
    return decodeURIComponent(val || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function getPriceNum(item: ApiProduct): number {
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
        FALLBACK_PRODUCT_IMAGE
    );
}

function getProductTag(item: ApiProduct): string {
    if (Array.isArray(item.badges) && item.badges.length > 0) {
        return String(item.badges[0]);
    }
    if (item.is_featured) return "Featured";
    return "Fresh";
}

export default function CategoryProductsComponent({
    slug: propSlug,
}: {
    slug?: string;
}) {
    const params = useParams<{ slug?: string }>();
    const rawSlug = propSlug || params?.slug || "";
    const targetSlug = normalizeSlug(rawSlug);

    const [categories, setCategories] = useState<ApiCategory[]>([]);
    const [brands, setBrands] = useState<ApiBrand[]>([]);
    const [allProducts, setAllProducts] = useState<ApiProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedBrand, setSelectedBrand] = useState<number | null>(null);
    const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">(
        "default"
    );

    const gridRef = useRef<HTMLDivElement>(null);

    const { addToCart, openCart } = useCartStore();
    const { addToWishlist, removeFromWishlist, wishlistItems } =
        useWishlistStore();
    const { openQuickView } = useQuickViewStore();

    useEffect(() => {
        let active = true;

        const loadCategoryPageData = async () => {
            try {
                setIsLoading(true);

                const [catJson, brandJson, prodJson] = await Promise.all([
                    fetchJsonDeduped("/api/storefront/categories"),
                    fetchJsonDeduped("/api/storefront/brands"),
                    fetchJsonDeduped("/api/products?all=true"),
                ]);

                if (!active) return;

                setCategories(extractList<ApiCategory>(catJson));
                setBrands(extractList<ApiBrand>(brandJson));
                setAllProducts(extractList<ApiProduct>(prodJson));
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        };

        loadCategoryPageData();
        return () => {
            active = false;
        };
    }, []);

    const currentCategory = useMemo(() => {
        if (!targetSlug) return null;
        return (
            categories.find((c) => {
                const cSlug = normalizeSlug(c.slug || "");
                const cNameSlug = normalizeSlug(c.name || "");
                return (
                    cSlug === targetSlug ||
                    cNameSlug === targetSlug ||
                    String(c.id) === rawSlug
                );
            }) || null
        );
    }, [categories, targetSlug, rawSlug]);

    const categoryTitle = useMemo(() => {
        if (currentCategory?.name) return currentCategory.name;
        if (!rawSlug) return "Category";
        return decodeURIComponent(rawSlug)
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }, [currentCategory, rawSlug]);

    const categoryProducts: DisplayProduct[] = useMemo(() => {
        const catId = currentCategory ? Number(currentCategory.id) : null;
        const catSlug = normalizeSlug(currentCategory?.slug || targetSlug);
        const catNameSlug = normalizeSlug(currentCategory?.name || "");

        return allProducts
            .filter((item) => {
                const candidateIds: number[] = [];
                for (const rawId of [
                    item.primary_category_id,
                    item.category_id,
                    item.category?.id,
                    ...(Array.isArray(item.category_ids) ? item.category_ids : []),
                    ...(Array.isArray(item.categories)
                        ? item.categories.map((c) => c?.id)
                        : []),
                ]) {
                    if (rawId !== null && rawId !== undefined && rawId !== "") {
                        const num = Number(rawId);
                        if (!Number.isNaN(num)) candidateIds.push(num);
                    }
                }

                const candidateSlugs: string[] = [];
                for (const rawSlugVal of [
                    item.category_slug,
                    item.primary_category_slug,
                    item.category?.slug,
                    item.category_name,
                    item.category?.name,
                    ...(Array.isArray(item.categories)
                        ? item.categories.flatMap((c) => [c?.slug, c?.name])
                        : []),
                ]) {
                    const norm = normalizeSlug(String(rawSlugVal || ""));
                    if (norm) candidateSlugs.push(norm);
                }

                const matchesById = catId !== null && candidateIds.includes(catId);
                const matchesBySlug =
                    Boolean(catSlug) &&
                    (candidateSlugs.includes(catSlug) ||
                        (Boolean(catNameSlug) && candidateSlugs.includes(catNameSlug)));

                return matchesById || matchesBySlug;
            })
            .map((item) => {
                const priceNum = getPriceNum(item);
                const brandId =
                    item.brand_id !== null && item.brand_id !== undefined
                        ? Number(item.brand_id)
                        : item.brand?.id !== undefined && item.brand?.id !== null
                            ? Number(item.brand.id)
                            : null;

                const matchedBrand = brands.find((b) => Number(b.id) === brandId);
                const brandName =
                    item.brand?.name || matchedBrand?.name || "Khazen Cafe";

                const inStock =
                    Array.isArray(item.variants) && item.variants.length > 0
                        ? item.variants.some((v) => v.in_stock !== false)
                        : true;

                return {
                    id: item.id,
                    variantId: item.variants?.find((variant) => variant.in_stock !== false)?.id,
                    name: item.name,
                    slug: item.slug,
                    categoryName: categoryTitle,
                    brandId,
                    brandName,
                    description:
                        item.short_description?.trim() ||
                        "Handcrafted fresh at Khazen Cafe.",
                    price: `$${priceNum.toFixed(2)}`,
                    priceNum,
                    rating: "4.9",
                    image: getProductImage(item),
                    tag: getProductTag(item),
                    inStock,
                };
            });
    }, [allProducts, currentCategory, targetSlug, brands, categoryTitle]);

    const availableBrands = useMemo(() => {
        const map = new Map<number, string>();
        for (const p of categoryProducts) {
            if (p.brandId !== null && !map.has(p.brandId)) {
                map.set(p.brandId, p.brandName);
            }
        }
        return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
    }, [categoryProducts]);

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const list = categoryProducts.filter((item) => {
            const matchesBrand =
                selectedBrand === null || item.brandId === selectedBrand;
            const matchesSearch =
                !q ||
                item.name.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q);
            return matchesBrand && matchesSearch;
        });

        if (sortBy === "price-asc") {
            return [...list].sort((a, b) => a.priceNum - b.priceNum);
        }
        if (sortBy === "price-desc") {
            return [...list].sort((a, b) => b.priceNum - a.priceNum);
        }
        return list;
    }, [categoryProducts, selectedBrand, searchQuery, sortBy]);

    useGSAP(
        () => {
            if (filteredProducts.length === 0) return;

            gsap.fromTo(
                ".category-product-card",
                { y: 22, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.45,
                    stagger: 0.05,
                    ease: "power2.out",
                    clearProps: "transform,opacity",
                }
            );
        },
        {
            dependencies: [
                targetSlug,
                selectedBrand,
                searchQuery,
                sortBy,
                filteredProducts.length,
            ],
            scope: gridRef,
        }
    );

    const isInWishlist = useCallback(
        (id: number) => wishlistItems.some((item) => item.id === id),
        [wishlistItems]
    );

    const headerBg =
        currentCategory?.image_url ||
        currentCategory?.image ||
        categoryProducts[0]?.image ||
        FALLBACK_HEADER_IMAGE;

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-[#0a0a0a] dark:text-stone-100 pb-24 transition-colors duration-300">
            <PageHeader
                title={categoryTitle}
                subtitle={
                    currentCategory?.description?.trim() ||
                    `Explore all ${categoryTitle} items available at Khazen Cafe.`
                }
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Menu", href: "/menu" },
                    { label: categoryTitle },
                ]}
                bgImage={headerBg}
            />

            <div className="max-w-[1400px] mx-auto px-4 md:px-8 mt-12">
                {/* Top bar: Back link + Count + Brand + Sort + Search */}
                <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 mb-8 bg-white dark:bg-[#121212] p-4 rounded-2xl border border-stone-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors">
                    <div className="flex flex-wrap items-center justify-between lg:justify-start gap-4">
                        <Link
                            href="/menu"
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 hover:text-[#ce893b] dark:hover:text-[#ce893b] transition-colors bg-stone-100 dark:bg-white/5 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-white/10"
                        >
                            <ArrowLeft size={15} /> All Menu
                        </Link>

                        <p className="text-sm text-stone-600 dark:text-stone-400">
                            Showing{" "}
                            <span className="text-[#ce893b] font-bold">
                                {filteredProducts.length}
                            </span>{" "}
                            of{" "}
                            <span className="text-[#ce893b] font-bold">
                                {categoryProducts.length}
                            </span>{" "}
                            products in{" "}
                            <span className="text-stone-900 dark:text-white font-semibold">
                                {categoryTitle}
                            </span>
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        {availableBrands.length > 1 && (
                            <div className="flex items-center gap-2 bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 rounded-xl px-3 py-2">
                                <SlidersHorizontal
                                    size={15}
                                    className="text-[#ce893b] shrink-0"
                                />
                                <select
                                    value={selectedBrand ?? ""}
                                    onChange={(e) =>
                                        setSelectedBrand(
                                            e.target.value ? Number(e.target.value) : null
                                        )
                                    }
                                    aria-label="Filter by brand"
                                    className="bg-transparent text-stone-900 dark:text-white text-sm focus:outline-none cursor-pointer"
                                >
                                    <option
                                        value=""
                                        className="bg-white dark:bg-[#121212] text-stone-900 dark:text-white"
                                    >
                                        All Brands
                                    </option>
                                    {availableBrands.map((b) => (
                                        <option
                                            key={b.id}
                                            value={b.id}
                                            className="bg-white dark:bg-[#121212] text-stone-900 dark:text-white"
                                        >
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <select
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(
                                    e.target.value as "default" | "price-asc" | "price-desc"
                                )
                            }
                            aria-label="Sort products"
                            className="bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b] cursor-pointer"
                        >
                            <option
                                value="default"
                                className="bg-white dark:bg-[#121212] text-stone-900 dark:text-white"
                            >
                                Sort: Featured
                            </option>
                            <option
                                value="price-asc"
                                className="bg-white dark:bg-[#121212] text-stone-900 dark:text-white"
                            >
                                Price: Low to High
                            </option>
                            <option
                                value="price-desc"
                                className="bg-white dark:bg-[#121212] text-stone-900 dark:text-white"
                            >
                                Price: High to Low
                            </option>
                        </select>

                        <div className="relative sm:w-64">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                            />
                            <input
                                type="text"
                                placeholder={`Search in ${categoryTitle}...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                            />
                        </div>
                    </div>
                </div>

                {/* Category quick switcher pills */}
                {categories.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {categories.map((cat) => {
                            const catSlug = normalizeSlug(cat.slug || cat.name);
                            const isCurrent =
                                (currentCategory &&
                                    Number(currentCategory.id) === Number(cat.id)) ||
                                catSlug === targetSlug;

                            return (
                                <Link
                                    key={cat.id}
                                    href={`/category/${cat.slug || catSlug}`}
                                    className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                                        isCurrent
                                            ? "bg-[#ce893b] text-black shadow-sm"
                                            : "bg-white dark:bg-[#121212] text-stone-700 dark:text-stone-400 border border-stone-200 dark:border-white/10 hover:text-stone-900 dark:hover:text-white hover:border-[#ce893b]/60"
                                    }`}
                                >
                                    {cat.name}
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* States & Products Grid */}
                {isLoading ? (
                    <div className="text-center py-24">
                        <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin mx-auto" />
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-24 bg-white dark:bg-[#121212] rounded-2xl border border-stone-200 dark:border-white/10 px-4 shadow-sm dark:shadow-none">
                        <h3 className="text-2xl font-bold text-stone-900 dark:text-white mb-2">
                            No products found in {categoryTitle}
                        </h3>
                        <p className="text-stone-600 dark:text-stone-400 mb-6">
                            Try clearing your search or brand filter, or explore other
                            categories.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            {(searchQuery || selectedBrand !== null) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setSelectedBrand(null);
                                    }}
                                    className="px-5 py-2.5 rounded-xl bg-[#ce893b] text-black text-xs font-bold uppercase tracking-wider cursor-pointer"
                                >
                                    Reset Filters
                                </button>
                            )}
                            <Link
                                href="/shop"
                                className="px-5 py-2.5 rounded-xl bg-stone-100 dark:bg-white/10 text-stone-900 dark:text-white text-xs font-bold uppercase tracking-wider hover:bg-stone-200 dark:hover:bg-white/20 transition-colors"
                            >
                                Browse All Shop
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div
                        ref={gridRef}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        {filteredProducts.map((item) => (
                            <div
                                key={item.id}
                                className="category-product-card group relative bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b] dark:hover:border-[#ce893b]/60 shadow-sm hover:shadow-md dark:shadow-none transition-all duration-500 flex flex-col"
                            >
                                <div className="relative h-60 overflow-hidden bg-stone-100 dark:bg-stone-900">
                                    <Link
                                        href={`/product/${item.slug || item.id}`}
                                        className="block w-full h-full"
                                    >
                                        <OptimizedImage
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                        />
                                    </Link>

                                    <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md z-10">
                                        {item.tag}
                                    </div>

                                    <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/15 z-10">
                                        <Star
                                            size={12}
                                            className="text-[#ce893b] fill-[#ce893b]"
                                        />
                                        {item.rating}
                                    </div>

                                    <div className="absolute top-14 right-4 flex flex-col gap-2 z-20">
                                        <button
                                            type="button"
                                            aria-label="Toggle wishlist"
                                            onClick={() => {
                                                if (isInWishlist(item.id)) {
                                                    removeFromWishlist(item.id);
                                                } else {
                                                    addToWishlist({
                                                        id: item.id,
                                                        variantId: item.variantId,
                                                        name: item.name,
                                                        category: item.categoryName,
                                                        price: item.price,
                                                        image: item.image,
                                                        inStock: item.inStock,
                                                    });
                                                }
                                            }}
                                            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer ${
                                                isInWishlist(item.id)
                                                    ? "bg-[#ce893b] text-black"
                                                    : "bg-white dark:bg-stone-900 text-stone-900 dark:text-white border border-stone-200 dark:border-white/15 hover:bg-[#ce893b] hover:text-black dark:hover:bg-[#ce893b] dark:hover:text-black"
                                            }`}
                                        >
                                            <Heart
                                                size={16}
                                                fill={isInWishlist(item.id) ? "currentColor" : "none"}
                                            />
                                        </button>

                                        <button
                                            type="button"
                                            aria-label="Quick view"
                                            onClick={() =>
                                                openQuickView({
                                                    id: item.id,
                                                    variantId: item.variantId,
                                                    name: item.name,
                                                    description: item.description,
                                                    price: item.price,
                                                    priceNum: item.priceNum,
                                                    rating: item.rating,
                                                    image: item.image,
                                                    tag: item.tag,
                                                })
                                            }
                                            className="w-10 h-10 rounded-full bg-white dark:bg-stone-900 text-stone-900 dark:text-white border border-stone-200 dark:border-white/15 hover:bg-[#ce893b] hover:text-black dark:hover:bg-[#ce893b] dark:hover:text-black flex items-center justify-center shadow-md transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer"
                                        >
                                            <Eye size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="p-6 flex flex-col flex-grow">
                                    <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2 group-hover:text-[#ce893b] transition-colors">
                                        <Link href={`/product/${item.slug || item.id}`}>
                                            {item.name}
                                        </Link>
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
                                            onClick={() => {
                                                addToCart({
                                                    id: item.id,
                                                    variantId: item.variantId,
                                                    name: item.name,
                                                    price: item.priceNum,
                                                    image: item.image,
                                                });
                                                openCart();
                                            }}
                                            className="group/btn relative inline-flex items-center justify-center gap-2 px-4 py-2 bg-transparent border border-[#ce893b] text-[#b87328] dark:text-[#ce893b] text-xs font-bold uppercase tracking-wider overflow-hidden transition-colors duration-300 hover:text-black dark:hover:text-black cursor-pointer rounded-lg"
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