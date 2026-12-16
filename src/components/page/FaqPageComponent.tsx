"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Search,
    ChevronDown,
    HelpCircle,
    Sparkles,
    MessageSquare,
    ArrowRight,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";

interface ApiFaqCategory {
    id?: number | string;
    name?: string | null;
    slug?: string | null;
}

interface ApiFaqItem {
    id: number | string;
    question?: string | null;
    title?: string | null;
    answer?: string | null;
    content?: string | null;
    description?: string | null;
    category?: string | ApiFaqCategory | null;
    category_name?: string | null;
    is_featured?: boolean | number | string | null;
    featured?: boolean | number | string | null;
    sort_order?: number | null;
    order?: number | null;
}

interface NormalizedFaqItem {
    id: number | string;
    question: string;
    answer: string;
    categoryName: string;
    isFeatured: boolean;
    sortOrder: number;
}

function extractFaqList(json: unknown): ApiFaqItem[] {
    if (Array.isArray(json)) return json;
    if (typeof json !== "object" || json === null) return [];
    const record = json as Record<string, unknown>;
    if (Array.isArray(record.data)) return record.data as ApiFaqItem[];
    if (Array.isArray(record.faqs)) return record.faqs as ApiFaqItem[];
    if (typeof record.data === "object" && record.data !== null) {
        const data = record.data as Record<string, unknown>;
        if (Array.isArray(data.faqs)) return data.faqs as ApiFaqItem[];
    }
    return [];
}

function parseBooleanFlag(val: unknown): boolean {
    if (val === true || val === 1 || val === "1") return true;
    if (typeof val === "string" && val.toLowerCase() === "true") return true;
    return false;
}

export default function FaqPageComponent() {
    const [faqs, setFaqs] = useState<NormalizedFaqItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [openId, setOpenId] = useState<string | number | null>(null);

    useEffect(() => {
        let active = true;

        const loadFaqs = async () => {
            setIsLoading(true);
            setError("");

            const endpoints = [
                "https://admin.khazencafe.com/api/v1/faq",
                "/api/v1/faq",
                "/api/faq",
            ];

            for (const endpoint of endpoints) {
                try {
                    const res = await fetch(endpoint, {
                        headers: { Accept: "application/json" },
                        cache: "no-store",
                    });
                    if (!res.ok) continue;

                    const json = await res.json();
                    const rawList = extractFaqList(json);

                    const normalized: NormalizedFaqItem[] = rawList
                        .filter((item) => item && (item.question || item.title))
                        .map((item, idx) => {
                            const question = String(
                                item.question || item.title || ""
                            ).trim();
                            const answer = String(
                                item.answer ||
                                    item.content ||
                                    item.description ||
                                    ""
                            ).trim();

                            const categoryName =
                                (typeof item.category === "string"
                                    ? item.category
                                    : item.category?.name) ||
                                item.category_name ||
                                "General";

                            const isFeatured =
                                parseBooleanFlag(item.is_featured) ||
                                parseBooleanFlag(item.featured);

                            const sortOrder = Number(
                                item.sort_order ?? item.order ?? idx
                            );

                            return {
                                id: item.id ?? idx,
                                question,
                                answer,
                                categoryName: String(categoryName).trim(),
                                isFeatured,
                                sortOrder: Number.isNaN(sortOrder)
                                    ? idx
                                    : sortOrder,
                            };
                        })
                        .sort((a, b) => a.sortOrder - b.sortOrder);

                    if (active) {
                        setFaqs(normalized);
                        if (normalized.length > 0) {
                            setOpenId(normalized[0].id);
                        }
                        setIsLoading(false);
                    }
                    return;
                } catch {
                    // Try next endpoint
                }
            }

            if (active) {
                setError("Failed to load FAQs. Please try again shortly.");
                setIsLoading(false);
            }
        };

        loadFaqs();
        return () => {
            active = false;
        };
    }, []);

    const filterTabs = useMemo(() => {
        const tabs = ["All"];
        if (faqs.some((f) => f.isFeatured)) {
            tabs.push("Featured");
        }
        for (const item of faqs) {
            if (item.categoryName && !tabs.includes(item.categoryName)) {
                tabs.push(item.categoryName);
            }
        }
        return tabs;
    }, [faqs]);

    const filteredFaqs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return faqs.filter((item) => {
            const matchesTab =
                activeFilter === "All"
                    ? true
                    : activeFilter === "Featured"
                      ? item.isFeatured
                      : item.categoryName === activeFilter;

            const matchesSearch =
                !q ||
                item.question.toLowerCase().includes(q) ||
                item.answer.toLowerCase().includes(q) ||
                item.categoryName.toLowerCase().includes(q);

            return matchesTab && matchesSearch;
        });
    }, [faqs, activeFilter, searchQuery]);

    const toggleAccordion = (id: string | number) => {
        setOpenId((prev) => (prev === id ? null : id));
    };

    return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white pb-24 transition-colors duration-300">
            <PageHeader
                title="Frequently Asked Questions"
                subtitle="Quick answers about our organic drinks, coffee beans, orders, and cafe experience."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
                bgImage="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1100px] mx-auto px-4 md:px-8 mt-14">
                {/* ফিল্টার ও সার্চ বার */}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-5 mb-10 bg-white dark:bg-[#121212] p-4 rounded-2xl border border-stone-200 dark:border-white/10 shadow-xs dark:shadow-none transition-colors duration-300">
                    <div className="flex flex-wrap justify-center lg:justify-start gap-2 w-full lg:w-auto">
                        {filterTabs.map((tab) => (
                            <button
                                type="button"
                                data-no-loader
                                key={tab}
                                onClick={() => setActiveFilter(tab)}
                                className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 inline-flex items-center gap-1.5 cursor-pointer ${
                                    activeFilter === tab
                                        ? "bg-[#ce893b] text-black shadow-md"
                                        : "text-stone-600 hover:text-stone-950 hover:bg-[#faf8f5] dark:text-stone-400 dark:hover:text-white dark:hover:bg-white/5"
                                }`}
                            >
                                {tab === "Featured" && <Sparkles size={13} />}
                                {tab}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full lg:w-72">
                        <Search
                            size={17}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                        />
                        <input
                            type="text"
                            placeholder="Search questions..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                        />
                    </div>
                </div>

                {/* এরর */}
                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {/* FAQ তালিকা */}
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, idx) => (
                            <div
                                key={idx}
                                className="h-20 rounded-2xl bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 animate-pulse"
                            />
                        ))}
                    </div>
                ) : filteredFaqs.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-[#121212] rounded-3xl border border-stone-200 dark:border-white/10 px-4 shadow-xs dark:shadow-none">
                        <HelpCircle
                            size={36}
                            className="mx-auto text-[#b87328] dark:text-[#ce893b] mb-3"
                        />
                        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">
                            No matching questions found
                        </h3>
                        <p className="text-sm text-stone-600 dark:text-stone-400">
                            Try clearing your search or selecting a different
                            category.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredFaqs.map((faq) => {
                            const isOpen = openId === faq.id;
                            const hasHtml = /<[a-z][\s\S]*>/i.test(faq.answer);

                            return (
                                <div
                                    key={faq.id}
                                    className={`bg-white dark:bg-[#121212] border rounded-2xl overflow-hidden transition-all duration-300 shadow-xs dark:shadow-none ${
                                        isOpen
                                            ? "border-[#ce893b]/70"
                                            : "border-stone-200 dark:border-white/10 hover:border-[#ce893b]/40"
                                    }`}
                                >
                                    <button
                                        type="button"
                                        data-no-loader
                                        aria-expanded={isOpen}
                                        onClick={() => toggleAccordion(faq.id)}
                                        className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#b87328] dark:text-[#ce893b]">
                                                    {faq.categoryName}
                                                </span>
                                                {faq.isFeatured && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#ce893b]/15 text-[#b87328] dark:text-[#ce893b]">
                                                        <Sparkles size={10} />{" "}
                                                        Featured
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-base md:text-lg font-bold text-stone-900 dark:text-white leading-snug">
                                                {faq.question}
                                            </h3>
                                        </div>

                                        <div
                                            className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-all duration-300 ${
                                                isOpen
                                                    ? "bg-[#ce893b] text-black rotate-180"
                                                    : "bg-[#faf8f5] dark:bg-white/5 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-white/10"
                                            }`}
                                        >
                                            <ChevronDown size={18} />
                                        </div>
                                    </button>

                                    {isOpen && (
                                        <div className="px-6 pb-6 pt-1 border-t border-stone-200/70 dark:border-white/5">
                                            {hasHtml ? (
                                                <div
                                                    className="prose prose-stone dark:prose-invert max-w-none text-sm md:text-base text-stone-600 dark:text-stone-400 leading-relaxed"
                                                    dangerouslySetInnerHTML={{
                                                        __html: faq.answer,
                                                    }}
                                                />
                                            ) : (
                                                <p className="text-sm md:text-base text-stone-600 dark:text-stone-400 leading-relaxed whitespace-pre-line">
                                                    {faq.answer}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* বটম সাপোর্ট CTA */}
                <div className="mt-14 bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs dark:shadow-none">
                    <div className="flex items-start gap-4 text-center md:text-left">
                        <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[#ce893b]/15 dark:bg-[#ce893b]/10 items-center justify-center text-[#b87328] dark:text-[#ce893b] shrink-0">
                            <MessageSquare size={22} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-stone-900 dark:text-white">
                                Still have questions?
                            </h3>
                            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                                Can&apos;t find the answer you&apos;re looking
                                for? Reach out to our team directly.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black font-bold uppercase tracking-wider text-xs px-7 py-4 rounded-xl transition-colors shrink-0"
                    >
                        Contact Support <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </div>
    );
}