"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, Heart, Eye, Plus } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ITEMS_PER_VIEW = 4;
const FALLBACK_PREMIUM_IMAGE =
  "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop";

interface ApiVariant {
  id?: number | string;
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
  short_description?: string | null;
  price_display?: string | null;
  primary_image?: string | null;
  category_name?: string | null;
  category_slug?: string | null;
  variants?: ApiVariant[];
  badges?: string[] | null;
  is_featured?: boolean;
}

interface PremiumCardItem {
  id: number;
  variantId?: number | string;
  title: string;
  slug: string;
  desc: string;
  image: string;
  tag: string;
  category: string;
  price: string;
  priceNum: number;
  rating: string;
  inStock: boolean;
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

export default function PremiumCollection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [rawProducts, setRawProducts] = useState<ApiProduct[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);

  const { addToCart, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();
  const { openQuickView } = useQuickViewStore();

  useEffect(() => {
    let active = true;

    const loadPremiumItems = async () => {
      try {
        const res = await fetch("/api/products?all=true", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`API Error: ${res.status}`);
        const json = await res.json();
        if (!active) return;

        const list: ApiProduct[] = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
            ? json.data
            : [];

        setRawProducts(list);
      } catch (err) {
        console.error("PremiumCollection fetch error:", err);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    };

    loadPremiumItems();
    return () => {
      active = false;
    };
  }, []);

  const premiumItems: PremiumCardItem[] = useMemo(() => {
    return rawProducts.map((item) => {
      const priceNum = getPriceNum(item);
      const tag =
        Array.isArray(item.badges) && item.badges.length > 0
          ? String(item.badges[0])
          : item.is_featured
            ? "Featured"
            : "Signature";

      const inStock =
        Array.isArray(item.variants) && item.variants.length > 0
          ? item.variants.some((v) => v.in_stock !== false)
          : true;

      return {
        id: item.id,
        variantId: item.variants?.find((variant) => variant.in_stock !== false)?.id,
        title: item.name,
        slug: item.slug || String(item.id),
        desc:
          item.short_description?.trim() ||
          "Curated in small batches at Khazen Cafe.",
        image:
          item.primary_image ||
          item.variants?.[0]?.image_url ||
          FALLBACK_PREMIUM_IMAGE,
        tag,
        category: item.category_name || item.category_slug || tag,
        price: `$${priceNum.toFixed(2)}`,
        priceNum,
        rating: "4.9",
        inStock,
      };
    });
  }, [rawProducts]);

  const totalPages = Math.max(1, Math.ceil(premiumItems.length / ITEMS_PER_VIEW));
  const safePage = Math.min(pageIndex, totalPages - 1);

  const visibleItems = useMemo(() => {
    const start = safePage * ITEMS_PER_VIEW;
    return premiumItems.slice(start, start + ITEMS_PER_VIEW);
  }, [premiumItems, safePage]);

  useEffect(() => {
    if (!isLoaded) return;
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [isLoaded, visibleItems.length, safePage]);

  useGSAP(
    () => {
      if (!isLoaded || visibleItems.length === 0 || !sectionRef.current) return;

      gsap.fromTo(
        ".premium-card",
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            once: true,
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [isLoaded, visibleItems.length, safePage] }
  );

  if (isLoaded && premiumItems.length === 0) {
    return null;
  }

  const isInWishlist = (id: number) =>
    wishlistItems.some((item) => item.id === id);

  const getQuickViewData = (item: PremiumCardItem) => ({
    id: item.id,
    variantId: item.variantId,
    name: item.title,
    description: item.desc,
    price: item.price,
    priceNum: item.priceNum,
    rating: item.rating,
    image: item.image,
    tag: item.tag,
  });

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#faf8f5] dark:bg-[#121212] text-stone-900 dark:text-white py-24 px-4 md:px-8 border-t border-stone-200/80 dark:border-white/5 overflow-hidden transition-colors duration-300"
    >
      <div className="max-w-[1400px] mx-auto z-10 relative">
        {/* হেডার */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Curated For You
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight">
              Premium{" "}
              <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                Collection
              </span>
            </h2>
          </div>

          {/* নেভিগেশন বাটন */}
          {totalPages > 1 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                data-no-loader
                aria-label="Previous collection"
                onClick={() => setPageIndex((p) => (p > 0 ? p - 1 : totalPages - 1))}
                className="w-12 h-12 rounded-full border border-stone-300 dark:border-white/10 bg-white dark:bg-transparent flex items-center justify-center text-stone-900 dark:text-white hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-all cursor-pointer"
              >
                <ArrowRight size={20} className="rotate-180" />
              </button>
              <button
                type="button"
                data-no-loader
                aria-label="Next collection"
                onClick={() => setPageIndex((p) => (p + 1) % totalPages)}
                className="w-12 h-12 rounded-full border border-stone-300 dark:border-white/10 bg-white dark:bg-transparent flex items-center justify-center text-stone-900 dark:text-white hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-all cursor-pointer"
              >
                <ArrowRight size={20} />
              </button>
            </div>
          )}
        </div>

        {/* প্রোডাক্ট গ্রিড */}
        {!isLoaded ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="h-[400px] rounded-3xl bg-white dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="premium-card group relative h-[400px] rounded-3xl overflow-hidden flex flex-col justify-end p-6 bg-white dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300"
              >
                {/* ইমেজ */}
                <OptimizedImage
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  src={item.image}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                />

                {/* লাইট ও ডার্ক গ্রেডিয়েন্ট */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f5]/95 via-[#faf8f5]/50 to-transparent dark:from-black/90 dark:via-black/40 dark:to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-500" />

                {/* ট্যাগ */}
                <div className="absolute top-5 left-5 bg-white/85 dark:bg-white/10 backdrop-blur-md border border-stone-200 dark:border-white/20 text-stone-900 dark:text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider z-10">
                  {item.tag}
                </div>

                {/* ডান দিকের উপরে Heart এবং Quick View */}
                <div className="absolute top-5 right-5 flex flex-col gap-2 z-20">
                  <button
                    type="button"
                    data-no-loader
                    onClick={() => {
                      if (isInWishlist(item.id)) {
                        removeFromWishlist(item.id);
                      } else {
                        addToWishlist({
                          id: item.id,
                          variantId: item.variantId,
                          name: item.title,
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
                    title="Add to Wishlist"
                  >
                    <Heart
                      size={16}
                      fill={isInWishlist(item.id) ? "currentColor" : "none"}
                    />
                  </button>

                  <button
                    type="button"
                    data-no-loader
                    onClick={() => openQuickView(getQuickViewData(item))}
                    className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#ce893b] flex items-center justify-center transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer shadow-md"
                    title="Quick View"
                  >
                    <Eye size={16} />
                  </button>
                </div>

                {/* টেক্সট কন্টেন্ট */}
                <div className="relative z-10 w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="text-2xl font-bold text-stone-900 dark:text-white group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors">
                      {item.title}
                    </h3>
                    <span className="text-lg font-black text-[#b87328] dark:text-[#ce893b] shrink-0">
                      {item.price}
                    </span>
                  </div>

                  <p className="text-sm text-stone-700 dark:text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 mb-4 line-clamp-2">
                    {item.desc}
                  </p>

                  <div className="flex items-center justify-between border-t border-stone-300/80 dark:border-white/20 pt-4">
                    <button
                      type="button"
                      data-no-loader
                      onClick={() => {
                        addToCart({
                          id: item.id,
                          variantId: item.variantId,
                          name: item.title,
                          price: item.priceNum,
                          image: item.image,
                        });
                        openCart();
                      }}
                      className="flex items-center gap-2 text-stone-900 dark:text-white text-sm font-bold uppercase tracking-widest hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors cursor-pointer"
                    >
                      Add to Cart <Plus size={16} />
                    </button>

                    <Link
                      href={`/product/${item.slug}`}
                      className="w-8 h-8 rounded-full bg-stone-900/10 hover:bg-[#ce893b] hover:text-black dark:bg-white/10 flex items-center justify-center text-stone-900 dark:text-white group-hover:bg-[#ce893b] group-hover:text-black transition-colors"
                    >
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}