"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import {
    Calendar,
    Clock,
    ArrowLeft,
    ArrowUpRight,
    Tag,
    Share2,
    Facebook,
    Twitter,
    Check,
    BookOpen,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import OptimizedImage from "@/components/ui/OptimizedImage";

interface MediaAsset {
    id?: number | string;
    url?: string | null;
    alt?: string | null;
}

interface TaxonomyItem {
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
    gallery_images?: (string | MediaAsset)[] | null;
    images?: (string | MediaAsset)[] | null;
    categories?: TaxonomyItem[] | null;
    category?: string | TaxonomyItem | null;
    category_name?: string | null;
    category_slug?: string | null;
    category_id?: number | string | null;
    tags?: (string | TaxonomyItem)[] | null;
    published_at?: string | null;
    date?: string | null;
    created_at?: string | null;
    read_time?: string | number | null;
    readTime?: string | null;
    reading_time?: string | number | null;
    author?: { name?: string | null; avatar?: string | null } | null;
}

interface RelatedPostCard {
    id: number | string;
    title: string;
    slug: string;
    image: string;
    categoryName: string;
    publishedAt: string;
    readTime: string;
}

const FALLBACK_BLOG_IMAGE =
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop";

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

function extractHeroImage(post: ApiBlogPost): string {
    return (
        resolveMediaUrl(post.featured_image) ||
        resolveMediaUrl(post.thumbnail) ||
        resolveMediaUrl(post.primary_image) ||
        resolveMediaUrl(post.image) ||
        resolveMediaUrl(post.image_url) ||
        resolveMediaUrl(post.gallery_images?.[0]) ||
        resolveMediaUrl(post.images?.[0]) ||
        FALLBACK_BLOG_IMAGE
    );
}

function extractGallery(post: ApiBlogPost): MediaAsset[] {
    const rawList = [
        ...(Array.isArray(post.gallery_images) ? post.gallery_images : []),
        ...(Array.isArray(post.images) ? post.images : []),
    ];

    const seen = new Set<string>();
    const result: MediaAsset[] = [];

    for (let i = 0; i < rawList.length; i++) {
        const item = rawList[i];
        const url = resolveMediaUrl(item);
        if (!url || seen.has(url)) continue;
        seen.add(url);
        result.push({
            id: typeof item === "object" && item?.id !== undefined ? item.id : i,
            url,
            alt:
                (typeof item === "object" && item?.alt) ||
                post.title ||
                post.name ||
                "Blog gallery image",
        });
    }

    return result;
}

function extractCategories(post: ApiBlogPost): string[] {
    const names: string[] = [];
    const pushName = (val?: string | null) => {
        if (val && String(val).trim()) {
            const cleaned = String(val).trim();
            if (!names.includes(cleaned)) names.push(cleaned);
        }
    };

    if (Array.isArray(post.categories)) {
        for (const cat of post.categories) {
            pushName(cat?.name);
        }
    }
    if (typeof post.category === "string") {
        pushName(post.category);
    } else if (post.category && typeof post.category === "object") {
        pushName(post.category.name);
    }
    pushName(post.category_name);

    return names.length > 0 ? names : ["Article"];
}

function extractTags(post: ApiBlogPost): string[] {
    if (!Array.isArray(post.tags) || post.tags.length === 0) {
        return ["Coffee", "Brewing", "Lifestyle"];
    }
    const tags = post.tags
        .map((t) => (typeof t === "string" ? t : t?.name || ""))
        .map((s) => String(s).trim())
        .filter(Boolean);

    return tags.length > 0 ? tags : ["Coffee", "Brewing", "Lifestyle"];
}

function extractPostList(json: unknown): ApiBlogPost[] {
    if (Array.isArray(json)) return json;
    if (typeof json === "object" && json !== null) {
        const record = json as Record<string, unknown>;
        if (Array.isArray(record.data)) return record.data as ApiBlogPost[];
        if (Array.isArray(record.posts)) return record.posts as ApiBlogPost[];
        if (typeof record.data === "object" && record.data !== null) {
            const data = record.data as Record<string, unknown>;
            if (Array.isArray(data.posts)) return data.posts as ApiBlogPost[];
        }
    }
    return [];
}

function unwrapSinglePost(json: unknown, targetSlug: string): ApiBlogPost | null {
    if (!json) return null;
    if (typeof json !== "object") return null;
    const record = json as Record<string, unknown>;
    const data = typeof record.data === "object" && record.data !== null
        ? record.data as Record<string, unknown>
        : null;

    const candidate =
        data && !Array.isArray(record.data)
            ? data.post && typeof data.post === "object"
                ? data.post
                : data
            : record.post && typeof record.post === "object"
                ? record.post
                : !Array.isArray(json) && (record.title || record.slug)
                    ? record
                    : null;

    if (candidate && typeof candidate === "object") {
        const candidateRecord = candidate as Record<string, unknown>;
        if (candidateRecord.title || candidateRecord.name) {
            return candidate as ApiBlogPost;
        }
    }

    const list = extractPostList(json);
    if (list.length > 0) {
        const normalizedTarget = decodeURIComponent(targetSlug).trim().toLowerCase();
        return (
            list.find(
                (item) =>
                    String(item.slug || "").toLowerCase() === normalizedTarget ||
                    String(item.id || "").toLowerCase() === normalizedTarget
            ) || null
        );
    }

    return null;
}

export default function BlogDetailsComponent({
    slug: propSlug,
}: {
    slug?: string;
}) {
    const params = useParams<{ slug?: string }>();
    const pathname = usePathname();

    const pathSlug = useMemo(() => {
        if (!pathname) return "";
        const parts = pathname.split("/").filter(Boolean);
        const blogIdx = parts.indexOf("blog");
        return blogIdx !== -1 && parts[blogIdx + 1] ? parts[blogIdx + 1] : "";
    }, [pathname]);

    const slug = propSlug || params?.slug || pathSlug || "";

    const [post, setPost] = useState<ApiBlogPost | null>(null);
    const [allPosts, setAllPosts] = useState<ApiBlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!slug) {
            queueMicrotask(() => {
                setIsLoading(false);
                setError("Article slug is missing.");
            });
            return;
        }

        let active = true;

        const loadPostAndRelated = async () => {
            setIsLoading(true);
            setError("");
            setPost(null);

            const encodedSlug = encodeURIComponent(slug);
            const detailEndpoints = [
                `https://admin.khazencafe.com/api/v1/blog/posts/${encodedSlug}`,
                `/api/v1/blog/posts/${encodedSlug}`,
                `/api/blog/posts/${encodedSlug}`,
            ];
            const listEndpoints = [
                "https://admin.khazencafe.com/api/v1/blog/posts",
                "/api/v1/blog/posts",
                "/api/blog/posts",
            ];

            let foundPost: ApiBlogPost | null = null;
            let loadedList: ApiBlogPost[] = [];

            for (const listEndpoint of listEndpoints) {
                try {
                    const listRes = await fetch(listEndpoint, { cache: "no-store" });
                    if (!listRes.ok) continue;
                    const listJson = await listRes.json();
                    const parsedList = extractPostList(listJson);
                    if (parsedList.length > 0) {
                        loadedList = parsedList;
                        foundPost = unwrapSinglePost(listJson, slug);
                        break;
                    }
                } catch {
                    // Continue
                }
            }

            for (const endpoint of detailEndpoints) {
                try {
                    const response = await fetch(endpoint, { cache: "no-store" });
                    if (!response.ok) continue;
                    const data = await response.json();
                    const single = unwrapSinglePost(data, slug);
                    if (single) {
                        foundPost = single;
                        break;
                    }
                } catch {
                    // Try next endpoint
                }
            }

            if (!active) return;

            setAllPosts(loadedList);
            if (foundPost) {
                setPost(foundPost);
            } else {
                setError("The article you're looking for doesn't exist.");
            }
            setIsLoading(false);
        };

        loadPostAndRelated();
        return () => {
            active = false;
        };
    }, [slug]);

    const relatedPosts: RelatedPostCard[] = useMemo(() => {
        if (!post || allPosts.length === 0) return [];

        const currentCategories = extractCategories(post).map((c) => c.toLowerCase());
        const others = allPosts.filter((item) => {
            const sameId =
                item.id !== undefined &&
                post.id !== undefined &&
                String(item.id) === String(post.id);
            const sameSlug =
                item.slug &&
                post.slug &&
                String(item.slug).toLowerCase() === String(post.slug).toLowerCase();
            return !sameId && !sameSlug && Boolean(item.title || item.name);
        });

        const sameCatPosts = others.filter((item) => {
            const itemCats = extractCategories(item).map((c) => c.toLowerCase());
            return itemCats.some((c) => currentCategories.includes(c));
        });
        const diffCatPosts = others.filter((item) => {
            const itemCats = extractCategories(item).map((c) => c.toLowerCase());
            return !itemCats.some((c) => currentCategories.includes(c));
        });

        const ordered = [...sameCatPosts, ...diffCatPosts].slice(0, 4);

        return ordered.map((item, idx) => {
            const itemTitle = String(item.title || item.name || "Untitled").trim();
            const itemCats = extractCategories(item);
            const textSource = `${item.excerpt || ""} ${stripHtml(
                item.content || item.body
            )}`;

            return {
                id: item.id ?? item.slug ?? idx,
                title: itemTitle,
                slug: (item.slug && String(item.slug).trim()) || String(item.id ?? idx),
                image: extractHeroImage(item),
                categoryName: itemCats[0] || "Article",
                publishedAt: formatDateLabel(
                    item.published_at || item.date || item.created_at
                ),
                readTime: formatReadTimeLabel(item, textSource),
            };
        });
    }, [post, allPosts]);

    const handleShare = useCallback(async () => {
        const shareUrl = typeof window !== "undefined" ? window.location.href : "";
        const shareTitle = post?.title || post?.name || "Khazen Cafe Article";

        try {
            if (typeof navigator !== "undefined" && navigator.share) {
                await navigator.share({ title: shareTitle, url: shareUrl });
                return;
            }
        } catch {
            // Fallback to clipboard copy
        }

        if (typeof navigator !== "undefined" && navigator.clipboard && shareUrl) {
            try {
                await navigator.clipboard.writeText(shareUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
            } catch {
                // Ignore clipboard error
            }
        }
    }, [post]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] flex items-center justify-center transition-colors duration-300">
                <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white flex items-center justify-center px-4 transition-colors duration-300">
                <div className="text-center max-w-md">
                    <h1 className="text-3xl font-black mb-4">Article Not Found</h1>
                    <p className="text-stone-600 dark:text-stone-400 mb-8">
                        {error || "The article you're looking for doesn't exist."}
                    </p>
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm px-8 py-4 rounded-xl hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                    >
                        <ArrowLeft size={18} /> Back to Blog
                    </Link>
                </div>
            </div>
        );
    }

    const title = String(post.title || post.name || "Untitled Article").trim();
    const heroImage = extractHeroImage(post);
    const galleryImages = extractGallery(post);
    const postCategories = extractCategories(post);
    const primaryCategory = postCategories[0] || "Article";
    const tags = extractTags(post);
    const formattedDate = formatDateLabel(
        post.published_at || post.date || post.created_at
    );
    const plainContent = stripHtml(post.content || post.body);
    const formattedReadTime = formatReadTimeLabel(
        post,
        `${post.excerpt || ""} ${plainContent}`
    );

    const hasHtmlContent = Boolean(
        (post.content && post.content.trim()) || (post.body && post.body.trim())
    );
    const bodyHtml = hasHtmlContent
        ? String(post.content || post.body)
        : `<p>${String(
              post.excerpt ||
                  post.short_description ||
                  post.summary ||
                  "Discover more stories and fresh brewing rituals at Khazen Cafe."
          )}</p>`;

    const shareUrl = typeof window !== "undefined" ? window.location.href : "";

    return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white pb-24 transition-colors duration-300">
            <PageHeader
                title={title}
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Blog", href: "/blog" },
                    { label: title },
                ]}
                bgImage={heroImage}
            />

            <div className="max-w-[1300px] mx-auto px-4 md:px-8 mt-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    {/* মেইন আর্টিকেল কলাম */}
                    <main className="lg:col-span-8">
                        {/* মেটা ডেটা */}
                        <div className="flex flex-wrap items-center gap-6 mb-8 pb-6 border-b border-stone-200 dark:border-white/10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[#ce893b]/20 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] font-bold overflow-hidden">
                                    {post.author?.avatar ? (
                                        <OptimizedImage
                                            fill={false}
                                            width={40}
                                            height={40}
                                            sizes="40px"
                                            src={post.author.avatar}
                                            alt={post.author.name || "Author"}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        post.author?.name?.charAt(0) || "K"
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs text-stone-500 uppercase tracking-wider">
                                        Written by
                                    </p>
                                    <p className="text-sm font-bold text-stone-900 dark:text-white">
                                        {post.author?.name || "Khazen Team"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 text-sm text-stone-600 dark:text-stone-400">
                                <span className="flex items-center gap-1.5">
                                    <Calendar
                                        size={14}
                                        className="text-[#b87328] dark:text-[#ce893b]"
                                    />{" "}
                                    {formattedDate}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock
                                        size={14}
                                        className="text-[#b87328] dark:text-[#ce893b]"
                                    />{" "}
                                    {formattedReadTime}
                                </span>
                            </div>

                            <div className="ml-auto flex items-center gap-2">
                                <button
                                    type="button"
                                    data-no-loader
                                    onClick={handleShare}
                                    className="w-9 h-9 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-600 dark:text-stone-400 hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-colors cursor-pointer"
                                    title={copied ? "Copied!" : "Share"}
                                    aria-label="Share article"
                                >
                                    {copied ? <Check size={16} /> : <Share2 size={16} />}
                                </button>
                                <a
                                    href={`https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                                        shareUrl
                                    )}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-9 h-9 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-600 dark:text-stone-400 hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-colors"
                                    title="Share on Facebook"
                                    aria-label="Share on Facebook"
                                >
                                    <Facebook size={16} />
                                </a>
                                <a
                                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                                        shareUrl
                                    )}&text=${encodeURIComponent(title)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-9 h-9 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-600 dark:text-stone-400 hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-colors"
                                    title="Share on Twitter"
                                    aria-label="Share on Twitter"
                                >
                                    <Twitter size={16} />
                                </a>
                            </div>
                        </div>

                        {/* ফিচার ইমেজ */}
                        <div className="relative w-full h-[300px] md:h-[460px] rounded-3xl overflow-hidden mb-10 bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 shadow-xs dark:shadow-none">
                            <OptimizedImage
                                fill
                                sizes="(max-width: 768px) 100vw, 70vw"
                                src={heroImage}
                                alt={
                                    (typeof post.featured_image === "object" &&
                                        post.featured_image?.alt) ||
                                    title
                                }
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-6 left-6 bg-[#ce893b] text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                                {primaryCategory}
                            </div>
                        </div>

                        {/* Excerpt */}
                        {post.excerpt && (
                            <p className="text-lg md:text-xl text-stone-700 dark:text-stone-300 font-medium leading-relaxed mb-8 bg-white dark:bg-[#121212] border-l-4 border-[#ce893b] p-6 rounded-r-2xl border-y border-r border-stone-200 dark:border-white/5">
                                {post.excerpt}
                            </p>
                        )}

                        {/* কন্টেন্ট */}
                        <article
                            className="prose prose-stone dark:prose-invert prose-lg max-w-none prose-headings:text-stone-900 dark:prose-headings:text-white prose-headings:font-black prose-p:text-stone-600 dark:prose-p:text-stone-400 prose-p:leading-relaxed prose-a:text-[#b87328] dark:prose-a:text-[#ce893b] prose-strong:text-stone-900 dark:prose-strong:text-white prose-img:rounded-2xl"
                            dangerouslySetInnerHTML={{ __html: bodyHtml }}
                        />

                        {/* গ্যালারি ইমেজ */}
                        {galleryImages.length > 0 && (
                            <div className="mt-12 pt-8 border-t border-stone-200 dark:border-white/10">
                                <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-4">
                                    Gallery
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {galleryImages.map((img, idx) => (
                                        <div
                                            key={`${img.id ?? idx}-${img.url}`}
                                            className="relative h-52 rounded-2xl overflow-hidden bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10"
                                        >
                                            <OptimizedImage
                                                fill
                                                sizes="(max-width: 768px) 50vw, 25vw"
                                                src={img.url || FALLBACK_BLOG_IMAGE}
                                                alt={img.alt || `${title} ${idx + 1}`}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ট্যাগ */}
                        <div className="mt-12 pt-8 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center gap-3">
                            <Tag
                                size={18}
                                className="text-[#b87328] dark:text-[#ce893b] shrink-0"
                            />
                            <span className="text-sm text-stone-600 dark:text-stone-400">
                                Tags:
                            </span>
                            {tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="px-3 py-1.5 bg-white dark:bg-white/5 rounded-full text-xs text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-white/10"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>

                        {/* অথর বায়ো */}
                        <div className="mt-12 p-6 bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-2xl flex items-center gap-4 shadow-xs dark:shadow-none transition-colors duration-300">
                            <div className="w-16 h-16 rounded-full bg-[#ce893b]/20 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] font-black text-2xl shrink-0 overflow-hidden">
                                {post.author?.avatar ? (
                                    <OptimizedImage
                                        fill={false}
                                        width={64}
                                        height={64}
                                        sizes="64px"
                                        src={post.author.avatar}
                                        alt={post.author.name || "Author"}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    post.author?.name?.charAt(0) || "K"
                                )}
                            </div>
                            <div>
                                <h3 className="text-stone-900 dark:text-white font-bold">
                                    {post.author?.name || "Khazen Team"}
                                </h3>
                                <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                                    Coffee enthusiast and writer at Khazen Cafe. Sharing stories
                                    and brewing tips with our community.
                                </p>
                            </div>
                        </div>

                        {/* ব্যাক টু ব্লগ */}
                        <div className="mt-12">
                            <Link
                                href="/blog"
                                className="inline-flex items-center gap-2 bg-white dark:bg-transparent border border-stone-300 dark:border-white/20 text-stone-900 dark:text-white font-bold uppercase tracking-wider text-sm px-8 py-4 rounded-xl hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                            >
                                <ArrowLeft size={18} /> Back to All Articles
                            </Link>
                        </div>
                    </main>

                    {/* সাইডবার কলাম */}
                    <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-28">
                        {/* Related Posts Card */}
                        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl p-6 shadow-xs dark:shadow-none transition-colors duration-300">
                            <div className="flex items-center justify-between mb-5 pb-3 border-b border-stone-200 dark:border-white/10">
                                <h2 className="text-lg font-black text-stone-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                    <BookOpen
                                        size={18}
                                        className="text-[#b87328] dark:text-[#ce893b]"
                                    />
                                    Related Posts
                                </h2>
                                <Link
                                    href="/blog"
                                    className="text-xs font-bold text-[#b87328] dark:text-[#ce893b] hover:underline"
                                >
                                    All Posts
                                </Link>
                            </div>

                            {relatedPosts.length === 0 ? (
                                <p className="text-sm text-stone-600 dark:text-stone-400 py-4">
                                    More stories coming soon from Khazen Cafe.
                                </p>
                            ) : (
                                <div className="space-y-5">
                                    {relatedPosts.map((rel) => (
                                        <Link
                                            key={rel.id}
                                            href={`/blog/${encodeURIComponent(rel.slug)}`}
                                            className="group flex items-start gap-4 pb-5 border-b border-stone-200/80 dark:border-white/5 last:pb-0 last:border-0"
                                        >
                                            <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#faf8f5] dark:bg-stone-900 border border-stone-200 dark:border-white/10">
                                                <OptimizedImage
                                                    fill
                                                    sizes="80px"
                                                    src={rel.image}
                                                    alt={rel.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#b87328] dark:text-[#ce893b] mb-1">
                                                    {rel.categoryName}
                                                </span>
                                                <h3 className="text-sm font-bold text-stone-900 dark:text-white group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors line-clamp-2 leading-snug mb-1.5">
                                                    {rel.title}
                                                </h3>
                                                <p className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-2">
                                                    <span>{rel.publishedAt}</span>
                                                    <span>•</span>
                                                    <span>{rel.readTime}</span>
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Categories & Tags Card */}
                        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl p-6 shadow-xs dark:shadow-none transition-colors duration-300 space-y-6">
                            <div>
                                <h3 className="text-sm font-black text-stone-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-stone-200 dark:border-white/10">
                                    Categories
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {postCategories.map((cat) => (
                                        <Link
                                            key={cat}
                                            href="/blog"
                                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#faf8f5] dark:bg-white/5 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                                        >
                                            {cat}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-black text-stone-900 dark:text-white uppercase tracking-wider mb-3 pb-2 border-b border-stone-200 dark:border-white/10">
                                    Article Tags
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-3 py-1 rounded-full text-xs bg-[#faf8f5] dark:bg-white/5 text-stone-600 dark:text-stone-400 border border-stone-200 dark:border-white/10"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <Link
                                href="/blog"
                                className="w-full flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                            >
                                Explore More Stories <ArrowUpRight size={15} />
                            </Link>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}