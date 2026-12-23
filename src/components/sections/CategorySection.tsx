"use client";

import { useRef, useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  image_url?: string | null;
  image?: string | null;
  products_count?: number;
}

interface ApiProduct {
  id: number;
  primary_category_id?: number | null;
  category_id?: number | null;
  category_slug?: string | null;
  category?: { id?: number; slug?: string } | null;
  primary_image?: string | null;
  variants?: { image_url?: string | null }[];
}

interface DisplayCategory {
  id: number;
  title: string;
  slug: string;
  itemsCount: number;
  image: string;
}

const FALLBACK_CATEGORY_IMAGES = [
  "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=800&auto=format&fit=crop",
];

// Infinite slow slide speed (pixels per second)
const SLOW_SLIDE_SPEED = 24;

export default function CategorySection() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const offsetRef = useRef(0);
  const isCardHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const movedDistanceRef = useRef(0);

  const [rawCategories, setRawCategories] = useState<ApiCategory[]>([]);
  const [rawProducts, setRawProducts] = useState<ApiProduct[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch("/api/storefront/categories", { cache: "no-store" }),
          fetch("/api/products?all=true", { cache: "no-store" }),
        ]);

        const catJson = catRes.ok ? await catRes.json() : [];
        const prodJson = prodRes.ok ? await prodRes.json() : [];

        if (!active) return;

        const cats: ApiCategory[] = Array.isArray(catJson)
          ? catJson
          : Array.isArray(catJson?.data)
            ? catJson.data
            : [];

        const prods: ApiProduct[] = Array.isArray(prodJson)
          ? prodJson
          : Array.isArray(prodJson?.data)
            ? prodJson.data
            : [];

        setRawCategories(cats);
        setRawProducts(prods);
      } catch (err) {
        console.error("CategorySection fetch error:", err);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    };

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const categories: DisplayCategory[] = useMemo(() => {
    return rawCategories.map((cat, index) => {
      const catId = Number(cat.id);
      const catSlug = (cat.slug || "").toLowerCase();

      const matchingProducts = rawProducts.filter((prod) => {
        const prodCatId =
          prod.primary_category_id ?? prod.category_id ?? prod.category?.id;
        const prodSlug = (
          prod.category_slug ||
          prod.category?.slug ||
          ""
        ).toLowerCase();

        return (
          (prodCatId !== null &&
            prodCatId !== undefined &&
            Number(prodCatId) === catId) ||
          (Boolean(catSlug) && prodSlug === catSlug)
        );
      });

      const count =
        matchingProducts.length > 0
          ? matchingProducts.length
          : Number(cat.products_count ?? 0);

      const firstProductImage =
        matchingProducts[0]?.primary_image ||
        matchingProducts[0]?.variants?.[0]?.image_url;

      const image =
        cat.image_url ||
        cat.image ||
        firstProductImage ||
        FALLBACK_CATEGORY_IMAGES[index % FALLBACK_CATEGORY_IMAGES.length];

      return {
        id: cat.id,
        title: cat.name,
        slug: cat.slug || encodeURIComponent(cat.name.toLowerCase()),
        itemsCount: count,
        image,
      };
    });
  }, [rawCategories, rawProducts]);

  // Triple copy for seamless infinite loop in both directions
  const loopedCategories = useMemo(() => {
    if (categories.length === 0) return [];
    return [...categories, ...categories, ...categories];
  }, [categories]);

  const getCycleWidth = useCallback(() => {
    const track = trackRef.current;
    if (!track || categories.length === 0) return 0;
    return track.scrollWidth / 3;
  }, [categories.length]);

  const applyOffset = useCallback(
    (rawOffset: number) => {
      const track = trackRef.current;
      const cycle = getCycleWidth();
      if (!track || cycle <= 0) return;

      let wrapped = rawOffset % cycle;
      if (wrapped < 0) wrapped += cycle;
      offsetRef.current = wrapped;
      gsap.set(track, { x: -(cycle + wrapped) });
    },
    [getCycleWidth]
  );

  // Sync position on load / resize
  useEffect(() => {
    if (!isLoaded || categories.length === 0) return;
    const handleResize = () => applyOffset(offsetRef.current);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isLoaded, categories.length, applyOffset]);

  // Continuous infinite slow auto-slide (pauses ONLY on card hover or drag)
  useEffect(() => {
    if (!isLoaded || categories.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isCardHoveredRef.current && !isDraggingRef.current) {
        applyOffset(offsetRef.current + SLOW_SLIDE_SPEED * dt);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isLoaded, categories.length, applyOffset]);

  // Window-level drag tracking so child Link clicks stay reliable
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - dragStartXRef.current;
      movedDistanceRef.current = Math.max(
        movedDistanceRef.current,
        Math.abs(deltaX)
      );
      applyOffset(dragStartOffsetRef.current - deltaX);
    };

    const onPointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [applyOffset]);

  const handleContainerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDraggingRef.current = true;
    movedDistanceRef.current = 0;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
  };

  useGSAP(
    () => {
      if (!isLoaded || categories.length === 0) return;

      gsap.from(".category-header", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
        },
      });
    },
    { scope: sectionRef, dependencies: [isLoaded, categories.length] }
  );

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white py-24 px-4 md:px-8 overflow-hidden select-none transition-colors duration-300"
    >
      {/* ব্যাকগ্রাউন্ডে হালকা গোল্ডেন গ্লো */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[500px] h-[500px] bg-[#ce893b]/10 dark:bg-[#ce893b]/5 rounded-full blur-[120px]"
      />

      <div className="relative max-w-[1400px] mx-auto z-10">
        {/* সেকশন হেডার */}
        <div className="category-header flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-xl">
            <p className="text-[#b87328] dark:text-[#ce893b] text-sm font-bold tracking-[0.2em] uppercase mb-3">
              Explore Our Menu
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight leading-tight">
              Browse by{" "}
              <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                Category
              </span>
            </h2>
          </div>

          <Link
            href="/menu"
            className="group flex items-center gap-2 text-stone-900 dark:text-white hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors pb-1 border-b border-transparent hover:border-[#ce893b]"
          >
            <span className="text-sm font-bold uppercase tracking-widest">
              View Full Menu
            </span>
            <ArrowUpRight
              size={18}
              className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
            />
          </Link>
        </div>

        {/* ক্যাটাগরি ইনফিনিট স্লো স্লাইডার ও ড্র্যাগ */}
        {!isLoaded ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="h-[380px] bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 text-stone-600 dark:text-stone-400">
            No categories available right now.
          </div>
        ) : (
          <div
            ref={containerRef}
            onPointerDown={handleContainerPointerDown}
            className="category-grid relative overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
          >
            <div ref={trackRef} className="flex gap-6 w-max will-change-transform">
              {loopedCategories.map((category, idx) => (
                <Link
                  href={`/category/${category.slug}`}
                  key={`${category.id}-${idx}`}
                  draggable={false}
                  onMouseEnter={() => {
                    isCardHoveredRef.current = true;
                  }}
                  onMouseLeave={() => {
                    isCardHoveredRef.current = false;
                  }}
                  onClick={(e) => {
                    if (movedDistanceRef.current > 8) {
                      e.preventDefault();
                      return;
                    }
                    e.preventDefault();
                    router.push(`/category/${category.slug}`);
                  }}
                  className="category-card group relative w-[280px] sm:w-[310px] lg:w-[332px] shrink-0 h-[380px] bg-white dark:bg-stone-900 border border-stone-200 dark:border-white/10 overflow-hidden block shadow-sm dark:shadow-none transition-colors duration-300"
                >
                  {/* ইমেজ কন্টেইনার */}
                  <div className="absolute inset-0 bg-stone-200 dark:bg-gray-900">
                    <OptimizedImage
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      src={category.image}
                      alt={category.title}
                      draggable={false}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-85 dark:opacity-80 group-hover:opacity-100"
                    />
                  </div>

                  {/* লাইট ও ডার্ক গ্রেডিয়েন্ট ওভারলে */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f5]/95 via-[#faf8f5]/35 to-transparent dark:from-black/90 dark:via-black/30 dark:to-transparent transition-opacity duration-500 group-hover:opacity-90 dark:group-hover:opacity-80" />

                  {/* গোল্ডেন বর্ডার (হোভার করলে ভেতরে আসবে) */}
                  <div className="absolute inset-4 border border-stone-900/15 dark:border-white/20 group-hover:border-[#ce893b]/70 transition-colors duration-500 z-10" />

                  {/* টেক্সট কন্টেন্ট */}
                  <div className="absolute bottom-0 left-0 w-full p-8 flex justify-between items-end z-20">
                    <div>
                      <h3 className="text-2xl font-bold text-stone-900 dark:text-white mb-1 group-hover:-translate-y-1 transition-transform duration-300">
                        {category.title}
                      </h3>
                      <p className="text-sm text-[#b87328] dark:text-[#ce893b] font-semibold opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        {category.itemsCount}{" "}
                        {category.itemsCount === 1 ? "Item" : "Items"}
                      </p>
                    </div>

                    {/* ছোট গোলাকার অ্যারো বাটন */}
                    <div className="w-10 h-10 rounded-full bg-white/80 dark:bg-white/10 backdrop-blur-md border border-stone-300 dark:border-white/20 flex items-center justify-center text-stone-900 dark:text-white opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      <ArrowUpRight size={18} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}