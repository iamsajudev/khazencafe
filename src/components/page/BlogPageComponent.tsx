"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Clock, ArrowRight, Search, Tag } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { apiFetch } from "@/lib/api";

interface BlogPost {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    image: string;
    category: { name: string; slug: string };
    published_at: string;
    read_time: string;
    author: { name: string; avatar: string };
}

export default function BlogPageComponent() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [categories, setCategories] = useState<string[]>(["All"]);

    useEffect(() => {
        fetchPosts();
        fetchCategories();
    }, []);

    const fetchPosts = async () => {
        try {
            const response = await fetch('/api/blog/posts');
            const data = await response.json();
            setPosts(data.data || data);
        } catch (err: any) {
            setError(err.message || "Failed to load blog posts.");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch('/api/blog/categories');
            const data = await response.json();
            const categoryData = data.data || data;
            setCategories(["All", ...categoryData.map((c: any) => c.name)]);
        } catch (err) {
            console.warn("Failed to load categories:", err);
        }
    };

    // ফিল্টারিং
    const filteredPosts = posts.filter((post) => {
        const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === "All" || post.category?.name === activeCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-24">
            <PageHeader
                title="Our Blog"
                subtitle="Stories, brewing tips, and news from Khazen Cafe."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
                bgImage="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1300px] mx-auto px-4 md:px-8 mt-12">

                {/* ফিল্টার এবং সার্চ */}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-12 bg-[#121212] p-4 rounded-2xl border border-white/5">
                    <div className="flex flex-wrap justify-center gap-2 w-full lg:w-auto">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300 ${activeCategory === cat
                                    ? "bg-[#c8a951] text-black shadow-lg"
                                    : "text-stone-400 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full lg:w-72">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                        <input
                            type="text"
                            placeholder="Search articles..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#c8a951] transition-colors"
                        />
                    </div>
                </div>

                {/* এরর */}
                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {/* লোডিং */}
                {isLoading ? (
                    <div className="text-center py-24">
                        <div className="w-10 h-10 border-4 border-[#c8a951] border-t-transparent rounded-full animate-spin mx-auto"></div>
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <div className="text-center py-24 bg-[#121212] rounded-3xl border border-white/5">
                        <h3 className="text-xl font-bold text-white mb-2">No articles found</h3>
                        <p className="text-stone-400">Try a different search or category.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredPosts.map((post) => (
                            <Link
                                href={`/blog/${post.slug}`}
                                key={post.id}
                                className="group flex flex-col bg-[#121212] border border-white/5 rounded-2xl overflow-hidden hover:border-[#c8a951]/40 transition-all duration-500"
                            >
                                <div className="relative h-60 overflow-hidden">
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                    <div className="absolute top-4 left-4 bg-[#c8a951] text-black text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                                        {post.category?.name || "Article"}
                                    </div>
                                </div>

                                <div className="p-6 flex flex-col flex-grow">
                                    <div className="flex items-center gap-4 text-xs text-stone-400 mb-3">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar size={13} className="text-[#c8a951]" /> {post.published_at}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Clock size={13} className="text-[#c8a951]" /> {post.read_time}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#c8a951] transition-colors leading-snug line-clamp-2">
                                        {post.title}
                                    </h3>
                                    <p className="text-sm text-stone-400 leading-relaxed mb-6 flex-grow line-clamp-3">
                                        {post.excerpt}
                                    </p>

                                    <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
                                        <span className="text-sm font-bold text-white group-hover:text-[#c8a951] transition-colors">
                                            Read Article
                                        </span>
                                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white group-hover:bg-[#c8a951] group-hover:text-black transition-all duration-300">
                                            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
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