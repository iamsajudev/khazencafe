"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BENTO_SPANS = [
  "md:col-span-2 md:row-span-2",
  "md:col-span-2 md:row-span-1",
  "md:col-span-1 md:row-span-1",
  "md:col-span-1 md:row-span-1",
];

const FALLBACK_MOSAIC_IMAGE =
  "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=1000&auto=format&fit=crop";

interface ApiCategory {
  id: number | string;
  name: string;
  slug?: string | null;
  image?: string | null;
  image_url?: string | null;
  primary_image?: string | null;
  products_count?: number | null;
}

interface ApiProduct {
  id: number | string;
  primary_category_id?: number | string | null;
  category_id?: number | string | null;
  category_slug?: string | null;
  category?: { id?: number | string | null; slug?: string | null } | null;
  primary_image?: string | null;
  variants?: { image_url?: string | null }[];
}

interface BentoCategoryItem {
  id: number | string;
  title: string;
  slug: string;
  itemsLabel: string;
  image: string;
  span: string;
}

function toSlug(value?: string | null): string {
  return decodeURIComponent(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CategoryProduct() {
  const sectionRef = useRef<HTMLElement>(null);
  const [rawCategories, setRawCategories] = useState<ApiCategory[]>([]);
  const [rawProducts, setRawProducts] = useState<ApiProduct[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const loadCategoryProducts = async () => {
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
        console.error("CategoryProduct fetch error:", err);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    };

    loadCategoryProducts();
    return () => {
      active = false;
    };
  }, []);

  const bentoItems: BentoCategoryItem[] = useMemo(() => {
    const validCategories = rawCategories.filter((c) => c && c.name);
    if (validCategories.length === 0) return [];

    return validCategories.slice(0, 4).map((cat, index) => {
      const catId = String(cat.id ?? "");
      const catSlug = toSlug(cat.slug || cat.name);

      const matchedProducts = rawProducts.filter((prod) => {
        const prodCatId =
          prod.primary_category_id ?? prod.category_id ?? prod.category?.id;
        const prodSlug = toSlug(prod.category_slug || prod.category?.slug);

        const idMatch =
          Boolean(catId) &&
          prodCatId !== null &&
          prodCatId !== undefined &&
          String(prodCatId) === catId;
        const slugMatch = Boolean(catSlug) && prodSlug === catSlug;

        return idMatch || slugMatch;
      });

      const count =
        matchedProducts.length > 0
          ? matchedProducts.length
          : Number(cat.products_count ?? 0);

      const firstProductImage =
        matchedProducts[0]?.primary_image ||
        matchedProducts[0]?.variants?.[0]?.image_url;

      const image =
        cat.primary_image ||
        cat.image_url ||
        cat.image ||
        firstProductImage ||
        FALLBACK_MOSAIC_IMAGE;

      return {
        id: cat.id ?? catSlug ?? index,
        title: cat.name,
        slug: catSlug || encodeURIComponent(cat.name.toLowerCase()),
        itemsLabel: `${count} ${count === 1 ? "Item" : "Items"}`,
        image,
        span: BENTO_SPANS[index % BENTO_SPANS.length],
      };
    });
  }, [rawCategories, rawProducts]);

  useEffect(() => {
    if (!isLoaded) return;
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [isLoaded, bentoItems.length]);

  useGSAP(
    () => {
      if (!isLoaded || bentoItems.length === 0 || !sectionRef.current) return;

      gsap.fromTo(
        ".mosaic-item",
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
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
    { scope: sectionRef, dependencies: [isLoaded, bentoItems.length] }
  );

  if (isLoaded && bentoItems.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white py-24 px-4 md:px-8 border-t border-stone-200/80 dark:border-white/5 overflow-hidden transition-colors duration-300"
    >
      <div className="max-w-[1300px] mx-auto z-10 relative">
        {/* হেডার */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Curated Selection
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight">
              Shop By{" "}
              <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                Category
              </span>
            </h2>
          </div>

          <Link
            href="/shop"
            className="group flex items-center gap-2 text-stone-900 dark:text-white hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors pb-1 border-b border-transparent hover:border-[#ce893b]"
          >
            <span className="text-sm font-bold uppercase tracking-widest">
              View All Products
            </span>
            <ArrowUpRight
              size={18}
              className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
            />
          </Link>
        </div>

        {/* Bento Grid (মোজাইক লেআউট) */}
        {!isLoaded ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 auto-rows-[250px] md:auto-rows-[300px]">
            {BENTO_SPANS.map((spanClass, idx) => (
              <div
                key={idx}
                className={`rounded-2xl bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 animate-pulse ${spanClass}`}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 auto-rows-[250px] md:auto-rows-[300px]">
            {bentoItems.map((cat) => (
              <Link
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                key={cat.id}
                className={`mosaic-item group relative overflow-hidden rounded-2xl bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300 ${cat.span}`}
              >
                {/* ইমেজ */}
                <OptimizedImage
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  src={cat.image}
                  alt={cat.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                />

                {/* লাইট ও ডার্ক ওভারলে */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f5]/90 via-[#faf8f5]/35 to-transparent dark:from-black/85 dark:via-black/40 dark:to-black/20 group-hover:opacity-95 transition-opacity duration-500" />

                {/* গোল্ডেন হোভার বর্ডার */}
                <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#ce893b]/60 transition-colors duration-500 rounded-2xl z-20" />

                {/* টেক্সট কন্টেন্ট */}
                <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end z-10">
                  <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-widest uppercase mb-1">
                      {cat.itemsLabel}
                    </p>
                    <h3 className="text-2xl md:text-3xl font-black text-stone-900 dark:text-white">
                      {cat.title}
                    </h3>
                  </div>

                  {/* অ্যারো বাটন */}
                  <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/85 dark:bg-white/10 backdrop-blur-md border border-stone-300 dark:border-white/20 flex items-center justify-center text-stone-900 dark:text-white opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500 shadow-xs dark:shadow-none">
                    <ArrowUpRight size={18} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}