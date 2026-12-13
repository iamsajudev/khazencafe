"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Calendar, Clock, ArrowLeft, Tag, Share2, Facebook, Twitter, Link2 } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { apiFetch } from "@/lib/api";

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    image: string;
    category: { name: string; slug: string };
    published_at: string;
    read_time: string;
    author: { name: string; avatar: string };
}

interface RelatedPost {
    id: number;
    title: string;
    slug: string;
    image: string;
    category: { name: string };
}

export default function BlogDetailsComponent() {
    const params = useParams();
    const slug = params?.slug as string;

    const [post, setPost] = useState<BlogPost | null>(null);
    const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (slug) {
            fetchPost();
        }
    }, [slug]);

    const fetchPost = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/blog/posts/${slug}`);
            const data = await response.json();
            setPost(data.data || data);
        } catch (err: any) {
            setError(err.message || "Failed to load article.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: post?.title,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert("Link copied to clipboard!");
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[#c8a951] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-black text-white mb-4">Article Not Found</h1>
                    <p className="text-stone-400 mb-8">{error || "The article you're looking for doesn't exist."}</p>
                    <Link href="/blog" className="inline-flex items-center gap-2 bg-[#c8a951] text-black font-bold uppercase tracking-wider text-sm px-8 py-4 rounded-xl hover:bg-white transition-colors">
                        <ArrowLeft size={18} /> Back to Blog
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-24">
            <PageHeader
                title={post.title}
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Blog", href: "/blog" },
                    { label: post.title },
                ]}
                bgImage={post.image}
            />

            <div className="max-w-[900px] mx-auto px-4 md:px-8 mt-12">
                {/* মেটা ডেটা */}
                <div className="flex flex-wrap items-center gap-6 mb-8 pb-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#c8a951]/20 flex items-center justify-center text-[#c8a951] font-bold overflow-hidden">
                            {post.author?.avatar ? (
                                <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover" />
                            ) : (
                                post.author?.name?.charAt(0) || "A"
                            )}
                        </div>
                        <div>
                            <p className="text-xs text-stone-500 uppercase tracking-wider">Written by</p>
                            <p className="text-sm font-bold text-white">{post.author?.name || "Khazen Team"}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-stone-400">
                        <span className="flex items-center gap-1.5"><Calendar size={14} className="text-[#c8a951]" /> {post.published_at}</span>
                        <span className="flex items-center gap-1.5"><Clock size={14} className="text-[#c8a951]" /> {post.read_time}</span>
                    </div>

                    <div className="ml-auto flex items-center gap-2">
                        <button onClick={handleShare} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-stone-400 hover:bg-[#c8a951] hover:text-black transition-colors" title="Share">
                            <Share2 size={16} />
                        </button>
                        <a href={`https://facebook.com/sharer/sharer.php?u=${typeof window !== 'undefined' ? window.location.href : ''}`} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-stone-400 hover:bg-[#c8a951] hover:text-black transition-colors" title="Share on Facebook">
                            <Facebook size={16} />
                        </a>
                        <a href={`https://twitter.com/intent/tweet?url=${typeof window !== 'undefined' ? window.location.href : ''}&text=${post.title}`} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-stone-400 hover:bg-[#c8a951] hover:text-black transition-colors" title="Share on Twitter">
                            <Twitter size={16} />
                        </a>
                    </div>
                </div>

                {/* ফিচার ইমেজ */}
                <div className="relative w-full h-[300px] md:h-[500px] rounded-3xl overflow-hidden mb-12 border border-white/10">
                    <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                    <div className="absolute top-6 left-6 bg-[#c8a951] text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                        {post.category?.name || "Article"}
                    </div>
                </div>

                {/* কন্টেন্ট */}
                <article
                    className="prose prose-invert prose-lg max-w-none prose-headings:text-white prose-headings:font-black prose-p:text-stone-400 prose-p:leading-relaxed prose-a:text-[#c8a951] prose-strong:text-white prose-img:rounded-2xl"
                    dangerouslySetInnerHTML={{ __html: post.content || post.excerpt }}
                />

                {/* ট্যাগ */}
                <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center gap-3">
                    <Tag size={18} className="text-[#c8a951]" />
                    <span className="text-sm text-stone-400">Tags:</span>
                    <span className="px-3 py-1.5 bg-white/5 rounded-full text-xs text-stone-300 border border-white/10">Coffee</span>
                    <span className="px-3 py-1.5 bg-white/5 rounded-full text-xs text-stone-300 border border-white/10">Brewing</span>
                    <span className="px-3 py-1.5 bg-white/5 rounded-full text-xs text-stone-300 border border-white/10">Lifestyle</span>
                </div>

                {/* অথর বায়ো */}
                <div className="mt-12 p-6 bg-[#121212] border border-white/5 rounded-2xl flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-[#c8a951]/20 flex items-center justify-center text-[#c8a951] font-black text-2xl shrink-0 overflow-hidden">
                        {post.author?.avatar ? (
                            <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover" />
                        ) : (
                            post.author?.name?.charAt(0) || "A"
                        )}
                    </div>
                    <div>
                        <h3 className="text-white font-bold">{post.author?.name || "Khazen Team"}</h3>
                        <p className="text-sm text-stone-400 mt-1">Coffee enthusiast and writer at Khazen Cafe. Sharing stories and brewing tips with our community.</p>
                    </div>
                </div>

                {/* ব্যাক টু ব্লগ */}
                <div className="mt-12 text-center">
                    <Link href="/blog" className="inline-flex items-center gap-2 border border-white/20 text-white font-bold uppercase tracking-wider text-sm px-8 py-4 rounded-xl hover:border-[#c8a951] hover:text-[#c8a951] transition-colors">
                        <ArrowLeft size={18} /> Back to All Articles
                    </Link>
                </div>
            </div>
        </div>
    );
}