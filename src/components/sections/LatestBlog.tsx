"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const POSTS_LIMIT = 3;
const FALLBACK_BLOG_IMAGE =
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop";

interface MediaAsset {
  id?: number | string;
  url?: string | null;
  alt?: string | null;
}

interface ApiBlogPost {
  id: number | string;
  title?: string | null;
  name?: string | null;
  slug?: string | null;
  category?: string | { name?: string | null } | null;
  category_name?: string | null;
  category_slug?: string | null;
  category_id?: number | string | null;
  excerpt?: string | null;
  short_description?: string | null;
  summary?: string | null;
  content?: string | null;
  body?: string | null;
  featured_image?: string | MediaAsset | null;
  thumbnail?: string | MediaAsset | null;
  image?: string | MediaAsset | null;
  image_url?: string | null;
  primary_image?: string | MediaAsset | null;
  cover_image?: string | MediaAsset | null;
  date?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  readTime?: string | null;
  read_time?: string | number | null;
  reading_time?: string | number | null;
}

interface BlogCardItem {
  id: number | string;
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  excerpt: string;
}

function stripHtml(value?: string | null): string {
  if (!value) return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDateLabel(raw?: string | null): string {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return String(raw);
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatReadTimeLabel(post: ApiBlogPost, textSource: string): string {
  const explicit = post.readTime ?? post.read_time ?? post.reading_time;
  if (explicit !== null && explicit !== undefined && String(explicit).trim() !== "") {
    const str = String(explicit).trim();
    return /min/i.test(str) ? str : `${str} min read`;
  }
  const words = textSource.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function resolveMediaUrl(val?: string | MediaAsset | null): string | null {
  if (!val) return null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    return trimmed || null;
  }
  if (typeof val === "object" && typeof val.url === "string") {
    const trimmed = val.url.trim();
    return trimmed || null;
  }
  return null;
}

function extractPostImage(post: ApiBlogPost): string {
  return (
    resolveMediaUrl(post.featured_image) ||
    resolveMediaUrl(post.thumbnail) ||
    resolveMediaUrl(post.primary_image) ||
    resolveMediaUrl(post.image) ||
    resolveMediaUrl(post.image_url) ||
    resolveMediaUrl(post.cover_image) ||
    FALLBACK_BLOG_IMAGE
  );
}

async function fetchBlogPosts(): Promise<ApiBlogPost[]> {
  const endpoints = [
    "https://admin.khazencafe.com/api/v1/blog/posts",
    "/api/v1/blog/posts",
    "/api/blog/posts",
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, { cache: "no-store" });
      if (!res.ok) continue;
      const json = await res.json();
      const list: ApiBlogPost[] = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.posts)
            ? json.posts
            : Array.isArray(json?.data?.posts)
              ? json.data.posts
              : [];
      if (list.length > 0) return list;
    } catch {
      // Try next endpoint
    }
  }

  return [];
}

export default function LatestBlog() {
  const sectionRef = useRef<HTMLElement>(null);
  const [rawPosts, setRawPosts] = useState<ApiBlogPost[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const loadPostsAndCategories = async () => {
      try {
        const [posts, catRes] = await Promise.all([
          fetchBlogPosts(),
          fetch("/api/v1/blog/categories", { cache: "no-store" }).catch(
            () => null
          ),
        ]);

        if (!active) return;

        const categoryMap = new Map<string, string>();
        if (catRes && catRes.ok) {
          const catJson = await catRes.json();
          const catRecord = typeof catJson === "object" && catJson !== null
            ? catJson as Record<string, unknown>
            : null;
          const catData = typeof catRecord?.data === "object" && catRecord.data !== null
            ? catRecord.data as Record<string, unknown>
            : null;
          const catList: Record<string, unknown>[] = Array.isArray(catJson)
            ? catJson as Record<string, unknown>[]
            : Array.isArray(catRecord?.data)
              ? catRecord.data as Record<string, unknown>[]
              : Array.isArray(catData?.categories)
                ? catData.categories as Record<string, unknown>[]
                : [];

          for (const c of catList) {
            if (c?.name) {
              if (c.id !== undefined && c.id !== null) {
                categoryMap.set(String(c.id), String(c.name));
              }
              if (c.slug) {
                categoryMap.set(String(c.slug).toLowerCase(), String(c.name));
              }
            }
          }
        }

        const enrichedPosts = posts.map((post) => {
          const mappedFromId =
            post.category_id !== undefined && post.category_id !== null
              ? categoryMap.get(String(post.category_id))
              : undefined;
          const mappedFromSlug = post.category_slug
            ? categoryMap.get(String(post.category_slug).toLowerCase())
            : undefined;

          return {
            ...post,
            category_name:
              post.category_name || mappedFromId || mappedFromSlug || null,
          };
        });

        setRawPosts(enrichedPosts);
      } finally {
        if (active) setIsLoaded(true);
      }
    };

    loadPostsAndCategories();
    return () => {
      active = false;
    };
  }, []);

  const blogs: BlogCardItem[] = useMemo(() => {
    return rawPosts
      .filter((post) => post && (post.title || post.name))
      .slice(0, POSTS_LIMIT)
      .map((post, idx) => {
        const title = String(post.title || post.name || "").trim();
        const cleanExcerpt =
          stripHtml(post.excerpt || post.short_description || post.summary) ||
          stripHtml(post.content || post.body).slice(0, 140) ||
          "Read the latest story from Khazen Cafe.";

        const categoryLabel =
          typeof post.category === "string"
            ? post.category
            : post.category?.name || post.category_name || "Journal";

        const rawDate = post.published_at || post.date || post.created_at;
        const dateLabel = formatDateLabel(rawDate) || "Recent";
        const readTimeLabel = formatReadTimeLabel(
          post,
          `${cleanExcerpt} ${stripHtml(post.content || post.body)}`
        );

        const slug =
          (post.slug && String(post.slug).trim()) || String(post.id ?? idx);

        return {
          id: post.id ?? slug ?? idx,
          slug,
          title,
          category: categoryLabel,
          date: dateLabel,
          readTime: readTimeLabel,
          image: extractPostImage(post),
          excerpt: cleanExcerpt,
        };
      });
  }, [rawPosts]);

  useEffect(() => {
    if (!isLoaded) return;
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [isLoaded, blogs.length]);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      gsap.fromTo(
        ".blog-header",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 88%",
            once: true,
          },
        }
      );

      if (blogs.length > 0) {
        gsap.fromTo(
          ".blog-card",
          { y: 28, scale: 0.97, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }
    },
    { scope: sectionRef, dependencies: [isLoaded, blogs.length] }
  );

  if (isLoaded && blogs.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white py-24 px-4 md:px-8 border-t border-stone-200/80 dark:border-white/5 overflow-hidden transition-colors duration-300"
    >
      <div className="max-w-[1300px] mx-auto z-10 relative">
        {/* সেকশন হেডার */}
        <div className="blog-header flex flex-col md:flex-row justify-between items-end mb-14 gap-6">
          <div>
            <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              From The Journal
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight">
              Latest{" "}
              <span className="text-[#b87328] dark:text-[#ce893b] italic font-serif">
                Stories
              </span>
            </h2>
          </div>
          <Link
            href="/blog"
            className="group flex items-center gap-2 text-stone-900 dark:text-white hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors pb-1 border-b border-transparent hover:border-[#ce893b]"
          >
            <span className="text-sm font-bold uppercase tracking-widest">
              View All Articles
            </span>
            <ArrowUpRight
              size={18}
              className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
            />
          </Link>
        </div>

        {/* ব্লগ গ্রিড */}
        {!isLoaded ? (
          <div className="blog-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="h-[420px] rounded-2xl bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="blog-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <Link
                href={`/blog/${encodeURIComponent(blog.slug)}`}
                key={blog.id}
                className="blog-card group flex flex-col bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-2xl overflow-hidden hover:border-[#ce893b]/50 shadow-sm hover:shadow-lg dark:shadow-none transition-all duration-500"
              >
                {/* ইমেজ সেকশন */}
                <div className="relative h-60 overflow-hidden bg-stone-200 dark:bg-stone-900">
                  <OptimizedImage
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    src={blog.image}
                    alt={blog.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  {/* ক্যাটাগরি ট্যাগ */}
                  <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider z-10 shadow-sm">
                    {blog.category}
                  </div>

                  {/* ওভারলে */}
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/35 transition-colors duration-500" />
                </div>

                {/* কন্টেন্ট সেকশন */}
                <div className="p-6 flex flex-col flex-grow">
                  {/* মেটা ডেটা */}
                  <div className="flex items-center gap-4 text-xs text-stone-600 dark:text-stone-400 mb-3">
                    <span className="flex items-center gap-1.5">
                      <Calendar
                        size={13}
                        className="text-[#b87328] dark:text-[#ce893b]"
                      />
                      {blog.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock
                        size={13}
                        className="text-[#b87328] dark:text-[#ce893b]"
                      />
                      {blog.readTime}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-3 group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors leading-snug">
                    {blog.title}
                  </h3>

                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-2">
                    {blog.excerpt}
                  </p>

                  {/* Read More বাটন */}
                  <div className="mt-auto pt-4 border-t border-stone-200 dark:border-white/10 flex items-center justify-between">
                    <span className="text-sm font-bold text-stone-900 dark:text-white group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors">
                      Read Article
                    </span>
                    <div className="w-8 h-8 rounded-full bg-stone-100 dark:bg-white/5 flex items-center justify-center text-stone-900 dark:text-white group-hover:bg-[#ce893b] group-hover:text-black transition-all duration-300">
                      <ArrowUpRight
                        size={16}
                        className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      />
                    </div>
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