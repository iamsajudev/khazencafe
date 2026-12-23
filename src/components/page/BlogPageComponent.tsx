"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Calendar, Clock, ArrowRight, Search } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import OptimizedImage from "@/components/ui/OptimizedImage";

interface MediaAsset {
    id?: number | string;
    url?: string | null;
    alt?: string | null;
}

interface ApiBlogCategory {
    id?: number | string;
    name?: string | null;
    slug?: string | null;
}

interface ApiBlogPost {
    id: number | string;
    title?: string | null;
    name?: string | null;
    slug?: string | null;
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
    category?: string | ApiBlogCategory | null;
    category_name?: string | null;
    category_slug?: string | null;
    category_id?: number | string | null;
    published_at?: string | null;
    date?: string | null;
    created_at?: string | null;
    read_time?: string | number | null;
    readTime?: string | null;
    reading_time?: string | number | null;
}

interface NormalizedBlogPost {
    id: number | string;
    title: string;
    slug: string;
    excerpt: string;
    image: string;
    categoryName: string;
    publishedAt: string;
    readTime: string;
}

const FALLBACK_BLOG_IMAGE =
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop";

function stripHtml(value?: string | null): string {
    if (!value) return "";
    return value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function formatDateLabel(raw?: string | null): string {
    if (!raw) return "Recent";
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return String(raw);
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    });
}

function formatReadTimeLabel(post: ApiBlogPost, textSource: string): string {
    const explicit = post.read_time ?? post.readTime ?? post.reading_time;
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

function extractList<T>(json: unknown, nestedKeys: string[] = []): T[] {
    if (Array.isArray(json)) return json;
    if (typeof json !== "object" || json === null) return [];
    const record = json as Record<string, unknown>;
    if (Array.isArray(record.data)) return record.data as T[];
    const data = typeof record.data === "object" && record.data !== null
        ? record.data as Record<string, unknown>
        : null;
    for (const key of nestedKeys) {
        if (Array.isArray(record[key])) return record[key] as T[];
        if (Array.isArray(data?.[key])) return data[key] as T[];
    }
    return [];
}

async function fetchJsonFromEndpoints(endpoints: string[]): Promise<unknown> {
    for (const endpoint of endpoints) {
        try {
            const res = await fetch(endpoint, { cache: "no-store" });
            if (!res.ok) continue;
            return await res.json();
        } catch {
            // Try next endpoint
        }
    }
    return null;
}

export default function BlogPageComponent() {
    const [posts, setPosts] = useState<NormalizedBlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [categories, setCategories] = useState<string[]>(["All"]);

    useEffect(() => {
        let active = true;

        const loadBlogData = async () => {
            try {
                setIsLoading(true);
                setError("");

                const [postsJson, catsJson] = await Promise.all([
                    fetchJsonFromEndpoints([
                        "https://admin.khazencafe.com/api/v1/blog/posts",
                        "/api/v1/blog/posts",
                        "/api/blog/posts",
                    ]),
                    fetchJsonFromEndpoints([
                        "https://admin.khazencafe.com/api/v1/blog/categories",
                        "/api/v1/blog/categories",
                        "/api/blog/categories",
                    ]),
                ]);

                if (!active) return;

                const catList = extractList<ApiBlogCategory>(catsJson, ["categories"]);
                const idToName = new Map<string, string>();
                const slugToName = new Map<string, string>();
                const categoryNames: string[] = [];

                for (const c of catList) {
                    const name = c?.name ? String(c.name).trim() : "";
                    if (!name) continue;
                    if (!categoryNames.includes(name)) {
                        categoryNames.push(name);
                    }
                    if (c.id !== undefined && c.id !== null) {
                        idToName.set(String(c.id), name);
                    }
                    if (c.slug) {
                        slugToName.set(String(c.slug).toLowerCase(), name);
                    }
                }

                const rawPosts = extractList<ApiBlogPost>(postsJson, ["posts"]);

                const normalized: NormalizedBlogPost[] = rawPosts
                    .filter((post) => post && (post.title || post.name))
                    .map((post, idx) => {
                        const title = String(post.title || post.name || "").trim();
                        const cleanExcerpt =
                            stripHtml(
                                post.excerpt || post.short_description || post.summary
                            ) ||
                            stripHtml(post.content || post.body).slice(0, 150) ||
                            "Read the latest story from Khazen Cafe.";

                        const mappedFromId =
                            post.category_id !== undefined && post.category_id !== null
                                ? idToName.get(String(post.category_id))
                                : undefined;
                        const mappedFromSlug = post.category_slug
                            ? slugToName.get(String(post.category_slug).toLowerCase())
                            : undefined;

                        const categoryName =
                            (typeof post.category === "string"
                                ? post.category
                                : post.category?.name) ||
                            post.category_name ||
                            mappedFromId ||
                            mappedFromSlug ||
                            "Article";

                        if (!categoryNames.includes(categoryName)) {
                            categoryNames.push(categoryName);
                        }

                        const rawDate =
                            post.published_at || post.date || post.created_at;
                        const publishedAt = formatDateLabel(rawDate);
                        const readTime = formatReadTimeLabel(
                            post,
                            `${cleanExcerpt} ${stripHtml(post.content || post.body)}`
                        );

                        const slug =
                            (post.slug && String(post.slug).trim()) ||
                            String(post.id ?? idx);

                        return {
                            id: post.id ?? slug ?? idx,
                            title,
                            slug,
                            excerpt: cleanExcerpt,
                            image: extractPostImage(post),
                            categoryName,
                            publishedAt,
                            readTime,
                        };
                    });

                if (!postsJson && normalized.length === 0) {
                    setError("Failed to load blog posts.");
                }

                setPosts(normalized);
                setCategories(["All", ...categoryNames]);
            } catch (err: unknown) {
                if (active) {
                    setError(err instanceof Error ? err.message : "Failed to load blog posts.");
                }
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        };

        loadBlogData();
        return () => {
            active = false;
        };
    }, []);

    const filteredPosts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return posts.filter((post) => {
            const matchesSearch =
                !q ||
                post.title.toLowerCase().includes(q) ||
                post.excerpt.toLowerCase().includes(q);
            const matchesCategory =
                activeCategory === "All" || post.categoryName === activeCategory;
            return matchesSearch && matchesCategory;
        });
    }, [posts, searchQuery, activeCategory]);

    return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white pb-24 transition-colors duration-300">
            <PageHeader
                title="Our Blog"
                subtitle="Stories, brewing tips, and news from Khazen Cafe."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
                bgImage="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1300px] mx-auto px-4 md:px-8 mt-12">
                {/* ফিল্টার এবং সার্চ */}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-12 bg-white dark:bg-[#121212] p-4 rounded-2xl border border-stone-200 dark:border-white/5 shadow-xs dark:shadow-none transition-colors duration-300">
                    <div className="flex flex-wrap justify-center gap-2 w-full lg:w-auto">
                        {categories.map((cat) => (
                            <button
                                type="button"
                                data-no-loader
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${activeCategory === cat
                                        ? "bg-[#ce893b] text-black shadow-md"
                                        : "text-stone-600 hover:text-stone-950 hover:bg-[#faf8f5] dark:text-stone-400 dark:hover:text-white dark:hover:bg-white/5"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full lg:w-72">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                        />
                        <input
                            type="text"
                            placeholder="Search articles..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                        />
                    </div>
                </div>

                {/* এরর */}
                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {/* লোডিং */}
                {isLoading ? (
                    <div className="text-center py-24">
                        <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin mx-auto" />
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <div className="text-center py-24 bg-white dark:bg-[#121212] rounded-3xl border border-stone-200 dark:border-white/5 px-4 shadow-xs dark:shadow-none">
                        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">
                            No articles found
                        </h3>
                        <p className="text-stone-600 dark:text-stone-400">
                            Try a different search or category.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredPosts.map((post) => (
                            <Link
                                href={`/blog/${encodeURIComponent(post.slug)}`}
                                key={post.id}
                                className="group flex flex-col bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b]/60 shadow-xs hover:shadow-lg dark:shadow-none transition-all duration-500"
                            >
                                <div className="relative h-60 overflow-hidden bg-[#faf8f5] dark:bg-stone-900">
                                    <OptimizedImage
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        src={post.image}
                                        alt={post.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                    <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                                        {post.categoryName}
                                    </div>
                                </div>

                                <div className="p-6 flex flex-col flex-grow">
                                    <div className="flex items-center gap-4 text-xs text-stone-600 dark:text-stone-400 mb-3">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar
                                                size={13}
                                                className="text-[#b87328] dark:text-[#ce893b]"
                                            />{" "}
                                            {post.publishedAt}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Clock
                                                size={13}
                                                className="text-[#b87328] dark:text-[#ce893b]"
                                            />{" "}
                                            {post.readTime}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-3 group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors leading-snug line-clamp-2">
                                        {post.title}
                                    </h3>
                                    <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-3">
                                        {post.excerpt}
                                    </p>

                                    <div className="mt-auto pt-4 border-t border-stone-200 dark:border-white/10 flex items-center justify-between">
                                        <span className="text-sm font-bold text-stone-900 dark:text-white group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors">
                                            Read Article
                                        </span>
                                        <div className="w-8 h-8 rounded-full bg-[#faf8f5] dark:bg-white/5 border border-stone-200/80 dark:border-transparent flex items-center justify-center text-stone-900 dark:text-white group-hover:bg-[#ce893b] group-hover:text-black transition-all duration-300">
                                            <ArrowRight
                                                size={16}
                                                className="group-hover:translate-x-0.5 transition-transform"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}