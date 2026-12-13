"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter, usePathname } from "next/navigation";
import {
    Star,
    Minus,
    Plus,
    ShoppingBag,
    Heart,
    ShieldCheck,
    Truck,
    RotateCcw,
    ThumbsUp,
    CheckCircle2,
    Zap,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";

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
    slug?: string | null;
    product_slug?: string | null;
    short_description?: string | null;
    description_html?: string | null;
    price_display?: string | null;
    primary_image?: string | null;
    image?: string | null;
    image_url?: string | null;
    images?: (string | { url?: string; image_url?: string })[] | null;
    primary_category_id?: number | null;
    category_slug?: string | null;
    category_name?: string | null;
    category?: { id?: number; name?: string; slug?: string } | null;
    variants?: ApiVariant[];
    badges?: string[];
    specifications?: { label?: string; name?: string; value?: string }[] | null;
}

interface FilterItem {
    id: number;
    name: string;
    slug: string;
}

interface NormalizedProduct {
    id: number;
    name: string;
    slug: string;
    category: string;
    categoryId: number | null;
    description: string;
    details: string;
    price: string;
    priceNum: number;
    rating: string;
    reviewsCount: number;
    images: string[];
    features: string[];
    inStock: boolean;
}

const FALLBACK_IMAGES = [
    "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop",
];

const INITIAL_REVIEWS = [
    {
        id: 1,
        name: "Sarah J.",
        rating: 5,
        date: "2 days ago",
        comment:
            "Absolutely love this! The quality and flavor are spot-on. Will definitely order again.",
        verified: true,
    },
    {
        id: 2,
        name: "Michael C.",
        rating: 4,
        date: "1 week ago",
        comment:
            "Great quality and fresh preparation. Solid choice for any time of the day.",
        verified: true,
    },
];

function toSlug(val?: string | null): string {
    return decodeURIComponent(val || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function stripHtml(html?: string | null): string {
    if (!html) return "";
    return html
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function extractPriceNum(item: ApiProduct): number {
    const v = item.variants?.[0];
    if (v) {
        const raw =
            v.effective_price_minor ?? v.sale_price_minor ?? v.regular_price_minor;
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

function extractImages(item: ApiProduct): string[] {
    const list: string[] = [];
    const pushUrl = (u?: string | null) => {
        if (u && typeof u === "string" && u.trim() && !list.includes(u.trim())) {
            list.push(u.trim());
        }
    };

    pushUrl(item.primary_image);
    pushUrl(item.image);
    pushUrl(item.image_url);

    if (Array.isArray(item.images)) {
        for (const img of item.images) {
            if (typeof img === "string") pushUrl(img);
            else if (img && typeof img === "object") pushUrl(img.url || img.image_url);
        }
    }

    for (const v of item.variants || []) {
        pushUrl(v.image_url);
    }

    return list.length > 0 ? list : [FALLBACK_IMAGES[0]];
}

function normalizeProduct(
    raw: ApiProduct,
    categories: FilterItem[]
): NormalizedProduct {
    const catId =
        raw.primary_category_id !== null && raw.primary_category_id !== undefined
            ? Number(raw.primary_category_id)
            : raw.category?.id !== undefined && raw.category?.id !== null
                ? Number(raw.category.id)
                : null;

    const matchedCat = categories.find((c) => Number(c.id) === catId);
    const categoryName =
        raw.category_name ||
        matchedCat?.name ||
        raw.category?.name ||
        "Cafe Collection";

    const priceNum = extractPriceNum(raw);
    const plainHtml = stripHtml(raw.description_html);
    const shortDesc =
        raw.short_description?.trim() ||
        plainHtml ||
        `Handcrafted ${raw.name} prepared fresh from Khazen Cafe.`;

    const detailsText =
        plainHtml ||
        `${raw.name} is crafted with carefully selected ingredients for rich flavor and consistent quality.`;

    const specFeatures = Array.isArray(raw.specifications)
        ? raw.specifications
            .map((s) => {
                const label = s.label || s.name || "";
                return label && s.value ? `${label}: ${s.value}` : s.value || label;
            })
            .filter(Boolean)
        : [];

    const badgeFeatures =
        Array.isArray(raw.badges) && raw.badges.length > 0
            ? raw.badges.map((b) => String(b))
            : [];

    const features =
        specFeatures.length > 0
            ? specFeatures.slice(0, 4)
            : badgeFeatures.length > 0
                ? [
                    ...badgeFeatures,
                    `Category: ${categoryName}`,
                    "Freshly Prepared",
                    "Quality Assured",
                ].slice(0, 4)
                : [
                    `Category: ${categoryName}`,
                    "Small-Batch Quality",
                    "Freshly Prepared",
                    "Khazen Cafe Original",
                ];

    const inStock =
        raw.variants && raw.variants.length > 0
            ? raw.variants.some((v) => v.in_stock !== false)
            : true;

    const resolvedSlug = raw.slug || raw.product_slug || toSlug(raw.name);

    return {
        id: raw.id,
        name: raw.name,
        slug: resolvedSlug,
        category: categoryName,
        categoryId: catId,
        description: shortDesc,
        details: detailsText,
        price: `$${priceNum.toFixed(2)}`,
        priceNum,
        rating: "4.9",
        reviewsCount: 124,
        images: extractImages(raw),
        features,
        inStock,
    };
}

function findBestProductMatch(
    prodList: ApiProduct[],
    rawParam: string
): ApiProduct | null {
    if (!rawParam || prodList.length === 0) return null;

    const decoded = decodeURIComponent(rawParam).trim().toLowerCase();
    const normalizedTarget = toSlug(rawParam);

    // 1. Exact ID or exact/normalized slug match
    const exact = prodList.find((p) => {
        const itemId = String(p.id ?? "").toLowerCase();
        const itemSlug = String(p.slug ?? "").trim().toLowerCase();
        const itemAltSlug = String(p.product_slug ?? "").trim().toLowerCase();
        const itemNormSlug = toSlug(p.slug || p.product_slug || p.name);

        return (
            itemId === decoded ||
            itemSlug === decoded ||
            itemAltSlug === decoded ||
            itemNormSlug === normalizedTarget
        );
    });
    if (exact) return exact;

    // 2. Fallback: token overlap match for slight slug differences
    const targetTokens = normalizedTarget.split("-").filter(Boolean);
    if (targetTokens.length === 0) return null;

    let bestItem: ApiProduct | null = null;
    let bestScore = 0;

    for (const p of prodList) {
        const candidateStr = toSlug(
            `${p.slug || ""} ${p.product_slug || ""} ${p.name || ""}`
        );
        const candidateTokens = candidateStr.split("-").filter(Boolean);
        if (candidateTokens.length === 0) continue;

        let matchedCount = 0;
        for (const token of targetTokens) {
            if (candidateTokens.includes(token)) {
                matchedCount += 1;
            }
        }

        const score = matchedCount / targetTokens.length;
        if (matchedCount >= 2 && score >= 0.6 && score > bestScore) {
            bestScore = score;
            bestItem = p;
        }
    }

    return bestItem;
}

export default function ProductDetailsComponent({
    slug: propSlug,
}: {
    slug?: string;
}) {
    const params = useParams<{ slug?: string }>();
    const pathname = usePathname();
    const router = useRouter();

    const pathSlug = useMemo(() => {
        if (!pathname) return "";
        const parts = pathname.split("/").filter(Boolean);
        const prodIdx = parts.indexOf("product");
        return prodIdx !== -1 && parts[prodIdx + 1] ? parts[prodIdx + 1] : "";
    }, [pathname]);

    const slugParam = propSlug || params?.slug || pathSlug || "";

    const [matchedRawProduct, setMatchedRawProduct] = useState<ApiProduct | null>(
        null
    );
    const [allProducts, setAllProducts] = useState<ApiProduct[]>([]);
    const [categories, setCategories] = useState<FilterItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [notFoundError, setNotFoundError] = useState(false);

    const [mainImage, setMainImage] = useState<string>(FALLBACK_IMAGES[0]);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description");
    const [reviews, setReviews] = useState(INITIAL_REVIEWS);
    const [newReview, setNewReview] = useState({
        name: "",
        comment: "",
        rating: 5,
    });
    const [reviewSubmitted, setReviewSubmitted] = useState(false);

    const { addToCart, openCart } = useCartStore();
    const { addToWishlist, removeFromWishlist, wishlistItems } =
        useWishlistStore();

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                setIsLoading(true);
                setNotFoundError(false);
                setMatchedRawProduct(null);
                setQuantity(1);
                setActiveTab("description");

                const [catRes, allProdRes] = await Promise.all([
                    fetch("/api/storefront/categories", { cache: "no-store" }),
                    fetch("/api/products?all=true", { cache: "no-store" }),
                ]);

                const catJson = catRes.ok ? await catRes.json() : [];
                const catList: FilterItem[] = Array.isArray(catJson)
                    ? catJson
                    : Array.isArray(catJson?.data)
                        ? catJson.data
                        : [];

                let prodList: ApiProduct[] = [];
                if (allProdRes.ok) {
                    const prodJson = await allProdRes.json();
                    prodList = Array.isArray(prodJson)
                        ? prodJson
                        : Array.isArray(prodJson?.data)
                            ? prodJson.data
                            : [];
                }

                const found = findBestProductMatch(prodList, slugParam);

                if (!active) return;

                setCategories(catList);
                setAllProducts(prodList);
                setMatchedRawProduct(found);
                setNotFoundError(!found);

                if (found) {
                    const imgs = extractImages(found);
                    setMainImage(imgs[0]);
                }
            } catch (err) {
                console.error("Product details load error:", err);
                if (active) setNotFoundError(true);
            } finally {
                if (active) setIsLoading(false);
            }
        };

        loadData();
        return () => {
            active = false;
        };
    }, [slugParam]);

    const product = useMemo(() => {
        if (!matchedRawProduct) return null;
        return normalizeProduct(matchedRawProduct, categories);
    }, [matchedRawProduct, categories]);

    const relatedProducts = useMemo(() => {
        if (!product || allProducts.length === 0) return [];
        const others = allProducts.filter(
            (p) => Number(p.id) !== Number(product.id)
        );
        const sameCategory = others.filter(
            (p) =>
                product.categoryId !== null &&
                Number(p.primary_category_id) === Number(product.categoryId)
        );
        const pool =
            sameCategory.length >= 4 ? sameCategory : [...sameCategory, ...others];
        return pool.slice(0, 4).map((raw) => {
            const norm = normalizeProduct(raw, categories);
            return {
                id: norm.id,
                name: norm.name,
                slug: norm.slug,
                category: norm.category,
                price: norm.price,
                priceNum: norm.priceNum,
                image: norm.images[0],
                inStock: norm.inStock,
            };
        });
    }, [product, allProducts, categories]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (notFoundError || !product) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center px-4 text-center">
                <h1 className="text-3xl font-black mb-3">Product Not Found</h1>
                <p className="text-stone-400 mb-6">
                    No product matched{" "}
                    <span className="text-[#ce893b] font-mono">
                        {slugParam || "(empty slug)"}
                    </span>
                    .
                </p>
                <Link
                    href="/shop"
                    className="px-6 py-3 rounded-xl bg-[#ce893b] text-black font-bold text-sm uppercase tracking-wider hover:bg-white transition-colors"
                >
                    Back to Shop
                </Link>
            </div>
        );
    }

    const isInWishlist = wishlistItems.some((item) => item.id === product.id);

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({
                id: product.id,
                name: product.name,
                price: product.priceNum,
                image: product.images[0],
            });
        }
        openCart();
    };

    const handleBuyNow = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({
                id: product.id,
                name: product.name,
                price: product.priceNum,
                image: product.images[0],
            });
        }
        router.push("/checkout");
    };

    const handleReviewSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const review = {
            id: Date.now(),
            name: newReview.name,
            rating: newReview.rating,
            date: "Just now",
            comment: newReview.comment,
            verified: true,
        };
        setReviews([review, ...reviews]);
        setNewReview({ name: "", comment: "", rating: 5 });
        setReviewSubmitted(true);
        setTimeout(() => setReviewSubmitted(false), 3000);
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-24">
            <PageHeader
                title="Product Details"
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Shop", href: "/shop" },
                    { label: product.name },
                ]}
            />

            <div className="max-w-[1300px] mx-auto px-4 md:px-8 mt-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
                    {/* বাম দিক: ইমেজ গ্যালারি */}
                    <div className="flex flex-col gap-4">
                        <div className="relative h-[400px] md:h-[600px] rounded-3xl overflow-hidden border border-white/10 group">
                            <img
                                src={mainImage}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute top-6 left-6 bg-[#ce893b] text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider z-10">
                                {product.category}
                            </div>
                        </div>

                        {product.images.length > 1 && (
                            <div className="grid grid-cols-4 gap-3">
                                {product.images.map((img, idx) => (
                                    <button
                                        type="button"
                                        key={`${img}-${idx}`}
                                        onClick={() => setMainImage(img)}
                                        className={`relative h-24 rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer ${mainImage === img
                                                ? "border-[#ce893b]"
                                                : "border-transparent hover:border-white/30 opacity-70 hover:opacity-100"
                                            }`}
                                    >
                                        <img
                                            src={img}
                                            alt={`${product.name} thumbnail ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ডান দিক: বিস্তারিত */}
                    <div className="flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={16}
                                        className="fill-[#ce893b] text-[#ce893b]"
                                    />
                                ))}
                            </div>
                            <span className="text-stone-400 text-sm">
                                ({product.reviewsCount} reviews)
                            </span>
                        </div>

                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
                            {product.name}
                        </h1>
                        <p className="text-3xl font-black text-[#ce893b] mb-6">
                            {product.price}
                        </p>

                        <p className="text-stone-400 leading-relaxed mb-8">
                            {product.description}
                        </p>

                        <div className="grid grid-cols-2 gap-3 mb-8">
                            {product.features.map((feat, idx) => (
                                <div
                                    key={`${feat}-${idx}`}
                                    className="flex items-center gap-2 text-sm text-stone-300"
                                >
                                    <ShieldCheck
                                        size={16}
                                        className="text-[#ce893b] shrink-0"
                                    />
                                    <span>{feat}</span>
                                </div>
                            ))}
                        </div>

                        {/* ১ম সারি: Quantity + Total + Wishlist */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
                            <div className="flex items-center justify-between gap-4 bg-white/5 rounded-xl px-4 py-3 border border-white/10 flex-1">
                                <div className="flex items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="text-stone-400 hover:text-white transition-colors cursor-pointer"
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span className="text-white font-bold w-6 text-center">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="text-stone-400 hover:text-white transition-colors cursor-pointer"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>
                                <span className="text-sm text-stone-400 whitespace-nowrap">
                                    Total:{" "}
                                    <span className="text-white font-bold">
                                        ${(product.priceNum * quantity).toFixed(2)}
                                    </span>
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    if (isInWishlist) removeFromWishlist(product.id);
                                    else
                                        addToWishlist({
                                            id: product.id,
                                            name: product.name,
                                            category: product.category,
                                            price: product.price,
                                            image: product.images[0],
                                            inStock: product.inStock,
                                        });
                                }}
                                className={`flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider border transition-colors whitespace-nowrap cursor-pointer ${isInWishlist
                                        ? "border-[#ce893b] text-[#ce893b] bg-[#ce893b]/10"
                                        : "border-white/20 text-white hover:border-[#ce893b] hover:text-[#ce893b]"
                                    }`}
                            >
                                <Heart
                                    size={18}
                                    fill={isInWishlist ? "currentColor" : "none"}
                                />
                                {isInWishlist ? "Remove" : "Wishlist"}
                            </button>
                        </div>

                        {/* ২য় সারি: Add to Cart + Buy Now */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-6">
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                className="flex-1 flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white font-bold uppercase tracking-wider text-sm py-4 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                <ShoppingBag size={18} /> Add to Cart
                            </button>
                            <button
                                type="button"
                                onClick={handleBuyNow}
                                className="flex-1 flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl hover:bg-white transition-colors cursor-pointer"
                            >
                                <Zap size={18} /> Buy Now
                            </button>
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/10 grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 text-sm text-stone-400">
                                <Truck size={18} className="text-[#ce893b]" /> Free Shipping over
                                $50
                            </div>
                            <div className="flex items-center gap-3 text-sm text-stone-400">
                                <RotateCcw size={18} className="text-[#ce893b]" /> 30 Days Return
                                Policy
                            </div>
                        </div>
                    </div>
                </div>

                {/* ট্যাব সেকশন */}
                <div className="mb-20">
                    <div className="flex border-b border-white/10 mb-8 overflow-x-auto">
                        {["description", "details", "reviews"].map((tab) => (
                            <button
                                type="button"
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-8 py-4 text-sm font-bold uppercase tracking-wider capitalize transition-colors border-b-2 whitespace-nowrap cursor-pointer ${activeTab === tab
                                        ? "border-[#ce893b] text-[#ce893b]"
                                        : "border-transparent text-stone-500 hover:text-white"
                                    }`}
                            >
                                {tab} {tab === "reviews" && `(${reviews.length})`}
                            </button>
                        ))}
                    </div>

                    <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                        {activeTab === "description" && (
                            <div className="space-y-4 text-stone-400 leading-relaxed">
                                <p>{product.description}</p>
                                <p>{product.details}</p>
                            </div>
                        )}

                        {activeTab === "details" && (
                            <ul className="space-y-4">
                                {product.features.map((feat, idx) => (
                                    <li
                                        key={`${feat}-${idx}`}
                                        className="flex items-center gap-3 text-stone-300 border-b border-white/5 pb-3 last:border-0"
                                    >
                                        <div className="w-2 h-2 rounded-full bg-[#ce893b]" /> {feat}
                                    </li>
                                ))}
                            </ul>
                        )}

                        {activeTab === "reviews" && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                <div className="lg:col-span-2 space-y-6">
                                    {reviews.map((review) => (
                                        <div
                                            key={review.id}
                                            className="bg-[#0a0a0a] border border-white/5 p-6 rounded-xl"
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/20 flex items-center justify-center text-[#ce893b] font-bold">
                                                        {review.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-white font-bold text-sm flex items-center gap-2">
                                                            {review.name}
                                                            {review.verified && (
                                                                <span title="Verified Purchase">
                                                                    <CheckCircle2
                                                                        size={12}
                                                                        className="text-[#ce893b]"
                                                                    />
                                                                </span>
                                                            )}
                                                        </h4>
                                                        <p className="text-stone-500 text-xs">
                                                            {review.date}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            size={12}
                                                            className={
                                                                i < review.rating
                                                                    ? "fill-[#ce893b] text-[#ce893b]"
                                                                    : "text-stone-600"
                                                            }
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-stone-400 text-sm leading-relaxed">
                                                {review.comment}
                                            </p>
                                            <button
                                                type="button"
                                                className="mt-4 flex items-center gap-2 text-xs text-stone-500 hover:text-[#ce893b] transition-colors cursor-pointer"
                                            >
                                                <ThumbsUp size={14} /> Helpful
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="lg:col-span-1">
                                    <div className="bg-[#0a0a0a] border border-white/10 p-6 rounded-xl sticky top-24">
                                        <h3 className="text-lg font-bold text-white mb-4">
                                            Write a Review
                                        </h3>
                                        {reviewSubmitted ? (
                                            <div className="text-center py-8">
                                                <CheckCircle2
                                                    size={40}
                                                    className="text-[#ce893b] mx-auto mb-3"
                                                />
                                                <p className="text-white font-bold">Thank you!</p>
                                                <p className="text-stone-400 text-sm">
                                                    Your review has been submitted.
                                                </p>
                                            </div>
                                        ) : (
                                            <form onSubmit={handleReviewSubmit} className="space-y-4">
                                                <div>
                                                    <label className="text-xs text-stone-500 mb-2 block">
                                                        Your Rating
                                                    </label>
                                                    <div className="flex gap-1">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <button
                                                                key={star}
                                                                type="button"
                                                                onClick={() =>
                                                                    setNewReview({ ...newReview, rating: star })
                                                                }
                                                                className="cursor-pointer"
                                                            >
                                                                <Star
                                                                    size={20}
                                                                    className={
                                                                        star <= newReview.rating
                                                                            ? "fill-[#ce893b] text-[#ce893b]"
                                                                            : "text-stone-600"
                                                                    }
                                                                />
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="Your Name"
                                                        value={newReview.name}
                                                        onChange={(e) =>
                                                            setNewReview({ ...newReview, name: e.target.value })
                                                        }
                                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                                    />
                                                </div>

                                                <div>
                                                    <textarea
                                                        rows={4}
                                                        required
                                                        placeholder="Write your review..."
                                                        value={newReview.comment}
                                                        onChange={(e) =>
                                                            setNewReview({
                                                                ...newReview,
                                                                comment: e.target.value,
                                                            })
                                                        }
                                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                                    />
                                                </div>

                                                <button
                                                    type="submit"
                                                    className="w-full bg-[#ce893b] text-black font-bold uppercase tracking-wider text-xs py-3.5 rounded-xl hover:bg-white transition-colors cursor-pointer"
                                                >
                                                    Submit Review
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-white mb-8">
                            You May Also{" "}
                            <span className="text-[#ce893b] italic font-serif">Like</span>
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {relatedProducts.map((rel) => (
                                <Link
                                    key={rel.id}
                                    href={`/product/${rel.slug || rel.id}`}
                                    className="group bg-[#121212] border border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b]/50 transition-colors"
                                >
                                    <div className="h-48 overflow-hidden">
                                        <img
                                            src={rel.image}
                                            alt={rel.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                    </div>
                                    <div className="p-5">
                                        <p className="text-xs text-[#ce893b] uppercase tracking-wider mb-1">
                                            {rel.category}
                                        </p>
                                        <h3 className="text-white font-bold text-lg mb-2 group-hover:text-[#ce893b] transition-colors">
                                            {rel.name}
                                        </h3>
                                        <p className="text-white font-black">{rel.price}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}