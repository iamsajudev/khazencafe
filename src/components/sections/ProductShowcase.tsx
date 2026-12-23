"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SHOWCASE_LIMIT = 2;
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=1000&auto=format&fit=crop";

interface ApiCategory {
  id: number | string;
  name: string;
  slug?: string | null;
  description?: string | null;
  short_description?: string | null;
  image?: string | null;
  image_url?: string | null;
  primary_image?: string | null;
}

interface ShowcaseCardItem {
  id: string | number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  link: string;
  tag: string;
}

let inFlightCategoriesPromise: Promise<ApiCategory[]> | null = null;
let cachedCategoriesList: { items: ApiCategory[]; expiresAt: number } | null =
  null;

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

async function fetchCategoriesOnce(): Promise<ApiCategory[]> {
  const now = Date.now();
  if (cachedCategoriesList && cachedCategoriesList.expiresAt > now) {
    return cachedCategoriesList.items;
  }

  if (inFlightCategoriesPromise) {
    return inFlightCategoriesPromise;
  }

  inFlightCategoriesPromise = (async () => {
    try {
      const res = await fetch("/api/storefront/categories", {
        cache: "no-store",
      });
      if (!res.ok) return [];
      const json = await res.json();
      const rawList: ApiCategory[] = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
          ? json.data
          : [];

      if (rawList.length > 0) {
        cachedCategoriesList = {
          items: rawList,
          expiresAt: Date.now() + 30000,
        };
      }
      return rawList;
    } catch {
      return [];
    } finally {
      inFlightCategoriesPromise = null;
    }
  })();

  return inFlightCategoriesPromise;
}

function mapCategoriesToShowcases(categories: ApiCategory[]): ShowcaseCardItem[] {
  const valid = categories.filter((c) => c && c.name);
  if (valid.length === 0) return [];

  return valid.slice(0, SHOWCASE_LIMIT).map((cat, idx) => {
    const slug = toSlug(cat.slug || cat.name);
    const cleanDesc =
      stripHtml(cat.short_description || cat.description) ||
      `Explore ${cat.name} items at Khazen Cafe.`;

    const resolvedImage =
      cat.primary_image || cat.image_url || cat.image || DEFAULT_IMAGE;

    return {
      id: cat.id ?? slug ?? idx,
      title: cat.name,
      subtitle: idx === 0 ? "Featured Category" : "Fresh Selection",
      description: cleanDesc,
      image: resolvedImage,
      link: `/category/${encodeURIComponent(slug)}`,
      tag: cat.name,
    };
  });
}

export default function ProductShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [items, setItems] = useState<ShowcaseCardItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    fetchCategoriesOnce()
      .then((cats) => {
        if (!active) return;
        setItems(mapCategoriesToShowcases(cats));
      })
      .finally(() => {
        if (active) setIsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      if (items.length === 0) return;

      gsap.from(".showcase-card", {
        y: 40,
        opacity: 0,
        duration: 0.75,
        stagger: 0.15,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [items] }
  );

  if (isLoaded && items.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white py-24 px-4 md:px-8 overflow-hidden border-t border-stone-200/80 dark:border-white/5 transition-colors duration-300"
    >
      <div className="relative max-w-[1400px] mx-auto z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {items.slice(0, SHOWCASE_LIMIT).map((item) => (
            <Link
              href={item.link}
              key={item.id}
              className="showcase-card group relative h-[450px] lg:h-[500px] rounded-3xl overflow-hidden flex flex-col justify-end p-8 md:p-10 bg-white dark:bg-stone-900 border border-stone-200 dark:border-white/10 hover:border-[#ce893b]/60 shadow-sm hover:shadow-lg dark:shadow-none transition-all duration-500"
            >
              <div className="absolute inset-0 w-full h-full overflow-hidden bg-stone-200 dark:bg-gray-900">
                <OptimizedImage
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110 opacity-75 dark:opacity-70 group-hover:opacity-95 dark:group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f5] via-[#faf8f5]/75 to-transparent dark:from-[#0a0a0a] dark:via-[#0a0a0a]/60 dark:to-transparent transition-colors duration-300" />
              </div>

              <div className="absolute top-8 left-8 bg-white/85 dark:bg-white/10 backdrop-blur-md border border-stone-200 dark:border-white/20 text-stone-900 dark:text-white text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider z-20">
                {item.tag}
              </div>

              <div className="relative z-20 w-full flex items-end justify-between">
                <div className="max-w-[80%]">
                  <p className="text-[#b87328] dark:text-[#ce893b] text-sm font-bold tracking-widest uppercase mb-2">
                    {item.subtitle}
                  </p>
                  <h3 className="text-3xl md:text-4xl font-black text-stone-900 dark:text-white mb-3 group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="text-stone-700 dark:text-stone-300 text-sm md:text-base leading-relaxed opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    {item.description}
                  </p>
                </div>

                <div className="w-14 h-14 rounded-full bg-[#ce893b] text-black flex items-center justify-center shrink-0 opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500 shadow-md">
                  <ArrowUpRight size={24} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}