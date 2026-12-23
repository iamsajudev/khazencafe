"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus, Star, ArrowRight, Heart, Eye } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";
import OptimizedImage from "@/components/ui/OptimizedImage";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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

interface FeaturedCardItem {
  id: number;
  variantId?: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: string;
  priceNum: number;
  rating: string;
  image: string;
  tag: string;
  inStock: boolean;
}

const FALLBACK_FEATURED_IMAGES = [
  "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1549903072-7e6e0bedb7fb?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=800&auto=format&fit=crop",
];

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

function getProductImage(item: ApiProduct, index: number): string {
  return (
    item.primary_image ||
    item.variants?.[0]?.image_url ||
    FALLBACK_FEATURED_IMAGES[index % FALLBACK_FEATURED_IMAGES.length]
  );
}

function getProductTag(item: ApiProduct): string {
  if (Array.isArray(item.badges) && item.badges.length > 0) {
    return String(item.badges[0]);
  }
  if (item.is_featured) return "Popular";
  return "Fresh";
}

export default function FeaturedMenu() {
  const sectionRef = useRef<HTMLElement>(null);
  const [rawProducts, setRawProducts] = useState<ApiProduct[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const { addToCart, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, wishlistItems } =
    useWishlistStore();
  const { openQuickView } = useQuickViewStore();

  useEffect(() => {
    let active = true;

    const loadFeaturedProducts = async () => {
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
        console.error("FeaturedMenu fetch error:", err);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    };

    loadFeaturedProducts();
    return () => {
      active = false;
    };
  }, []);

  const featuredItems: FeaturedCardItem[] = useMemo(() => {
    const featuredFirst = rawProducts.filter(
      (item) =>
        Boolean(item.is_featured) ||
        (Array.isArray(item.badges) && item.badges.length > 0)
    );

    const sourcePool =
      featuredFirst.length >= 4
        ? featuredFirst
        : [
          ...featuredFirst,
          ...rawProducts.filter((p) => !featuredFirst.includes(p)),
        ];

    return sourcePool.slice(0, 8).map((item, idx) => {
      const priceNum = getProductPriceNum(item);
      const image = getProductImage(item, idx);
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
        category: item.category_name || item.category_slug || tag,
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
  }, [rawProducts]);

  useEffect(() => {
    if (!isLoaded || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".menu-header", {
        y: 18,
        opacity: 0,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "all",
      });

      gsap.from(".menu-card", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "all",
      });
    }, sectionRef);

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [isLoaded, featuredItems.length]);

  const isInWishlist = (id: number) =>
    wishlistItems.some((item) => item.id === id);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white py-24 px-4 md:px-8 overflow-x-clip transition-colors duration-300"
    >
      <div className="relative max-w-[1400px] mx-auto z-10">
        <div className="menu-header flex flex-col items-center text-center mb-16">
          <p className="text-[#b87328] dark:text-[#ce893b] text-sm font-bold tracking-[0.2em] uppercase mb-3">
            Handpicked For You
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight">
            Featured{" "}
            <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
              Menu
            </span>
          </h2>
          <p className="mt-4 text-stone-600 dark:text-stone-400 max-w-2xl text-sm md:text-base font-light">
            Discover our most loved coffee blends and freshly baked pastries,
            crafted to perfection by our expert baristas.
          </p>
        </div>

        {!isLoaded ? (
          <div className="menu-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="h-[380px] bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : featuredItems.length === 0 ? (
          <div className="text-center py-12 text-stone-600 dark:text-stone-400">
            No featured items available right now.
          </div>
        ) : (
          <div className="menu-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredItems.map((item) => (
              <Link
                href={`/product/${item.slug || item.id}`}
                key={item.id}
                className="menu-card group relative bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b]/60 shadow-sm hover:shadow-lg dark:shadow-none transition-all duration-500 flex flex-col cursor-pointer"
              >
                <div className="relative h-60 overflow-hidden bg-stone-200 dark:bg-stone-900">
                  <OptimizedImage
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg z-10">
                    {item.tag}
                  </div>

                  <div className="absolute top-4 right-4 bg-black/75 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/10 z-10">
                    <Star
                      size={12}
                      className="text-[#ce893b] fill-[#ce893b]"
                    />
                    {item.rating}
                  </div>

                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-20">
                    <button
                      type="button"
                      data-no-loader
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
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${isInWishlist(item.id)
                          ? "bg-[#ce893b] text-black"
                          : "bg-white text-black hover:bg-[#ce893b]"
                        }`}
                      title="Add to Wishlist"
                    >
                      <Heart
                        size={18}
                        fill={isInWishlist(item.id) ? "currentColor" : "none"}
                      />
                    </button>

                    <button
                      type="button"
                      data-no-loader
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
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
                        });
                      }}
                      className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#ce893b] flex items-center justify-center transition-colors cursor-pointer"
                      title="Quick View"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>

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
        )}

        <div className="mt-16 text-center">
          <Link
            href="/menu"
            className="group inline-flex items-center gap-3 px-8 py-4 border border-stone-300 dark:border-white/20 text-stone-900 dark:text-white text-sm font-bold uppercase tracking-widest hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-all duration-300"
          >
            Explore Full Menu
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1.5 transition-transform"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}