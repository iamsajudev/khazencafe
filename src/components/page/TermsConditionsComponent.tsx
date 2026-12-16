"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    FileText,
    Calendar,
    ArrowLeft,
    ShieldCheck,
    RotateCcw,
    AlertCircle,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";

interface LegalPageData {
    title: string;
    subtitle?: string;
    content: string;
    version?: string;
    updatedAt?: string;
    effectiveDate?: string;
    expirationDate?: string;
}

function formatDateLabel(raw?: string | null): string | undefined {
    if (!raw) return undefined;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return String(raw);
    return parsed.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

function unwrapPagePayload(json: unknown, fallbackTitle: string): LegalPageData | null {
    if (!json || typeof json !== "object") return null;

    const record = json as Record<string, unknown>;
    const data = typeof record.data === "object" && record.data !== null
        ? record.data as Record<string, unknown>
        : null;
    const page = typeof record.page === "object" && record.page !== null
        ? record.page as Record<string, unknown>
        : null;
    const dataPage = typeof data?.page === "object" && data.page !== null
        ? data.page as Record<string, unknown>
        : null;
    const root =
        page ||
        dataPage ||
        (data && !Array.isArray(data) ? data : record);

    const rawContent =
        root?.body_html ||
        root?.content ||
        root?.body ||
        root?.description ||
        root?.html ||
        "";

    if (!rawContent && !root?.title && !root?.name) {
        return null;
    }

    const seo = typeof root?.seo === "object" && root.seo !== null
        ? root.seo as Record<string, unknown>
        : null;
    const seoDesc =
        typeof (seo?.meta_description || seo?.og_description) === "string"
            ? String(seo?.meta_description || seo?.og_description)
            : undefined;

    return {
        title: String(root?.title || root?.name || fallbackTitle).trim(),
        subtitle:
            (typeof (root?.subtitle || root?.excerpt || root?.summary) === "string"
                ? String(root?.subtitle || root?.excerpt || root?.summary)
                : undefined) ||
            (typeof seoDesc === "string" && seoDesc.trim() ? seoDesc.trim() : undefined),
        content: String(rawContent || "").trim(),
        version:
            root?.version !== null && root?.version !== undefined && String(root.version).trim() !== ""
                ? String(root.version).trim()
                : undefined,
        updatedAt: formatDateLabel(String(root?.updated_at || root?.published_at || "")),
        effectiveDate: formatDateLabel(String(root?.effective_date || root?.effective_from || "")),
        expirationDate: formatDateLabel(String(root?.expiration_date || "")),
    };
}

export default function TermsConditionsComponent() {
    const [pageData, setPageData] = useState<LegalPageData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadTermsPage = async () => {
            setIsLoading(true);
            setError("");

            const endpoints = [
                "https://admin.khazencafe.com/api/v1/terms",
                "/api/v1/terms",
                "https://admin.khazencafe.com/api/v1/pages/terms-and-conditions",
                "https://admin.khazencafe.com/api/v1/pages/terms",
                "https://admin.khazencafe.com/api/v1/pages/terms-conditions",
            ];

            for (const endpoint of endpoints) {
                try {
                    const res = await fetch(endpoint, {
                        headers: { Accept: "application/json" },
                        cache: "no-store",
                    });
                    if (!res.ok) continue;

                    const json = await res.json();
                    const parsed = unwrapPagePayload(json, "Terms & Conditions");
                    if (parsed && active) {
                        setPageData(parsed);
                        setIsLoading(false);
                        return;
                    }
                } catch {
                    // Try next endpoint
                }
            }

            if (active) {
                setError("Terms & Conditions content is currently unavailable.");
                setIsLoading(false);
            }
        };

        loadTermsPage();
        return () => {
            active = false;
        };
    }, []);

    const title = pageData?.title || "Terms & Conditions";
    const subtitle =
        pageData?.subtitle ||
        "Rules, guidelines, and terms governing your use of Khazen Cafe services.";
    const hasHtml = Boolean(
        pageData?.content && /<[a-z][\s\S]*>/i.test(pageData.content)
    );

    return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white pb-24 transition-colors duration-300">
            <PageHeader
                title={title}
                subtitle={subtitle}
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Terms & Conditions" },
                ]}
                bgImage="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1000px] mx-auto px-4 md:px-8 mt-14">
                {isLoading ? (
                    <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-8 md:p-12 space-y-5 animate-pulse">
                        <div className="h-7 w-1/3 rounded-lg bg-stone-200 dark:bg-white/10" />
                        <div className="h-4 w-full rounded bg-stone-200 dark:bg-white/10" />
                        <div className="h-4 w-5/6 rounded bg-stone-200 dark:bg-white/10" />
                        <div className="h-4 w-4/6 rounded bg-stone-200 dark:bg-white/10" />
                    </div>
                ) : error || !pageData ? (
                    <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-10 text-center shadow-xs dark:shadow-none">
                        <AlertCircle
                            size={36}
                            className="mx-auto text-[#b87328] dark:text-[#ce893b] mb-3"
                        />
                        <h2 className="text-2xl font-black mb-2">
                            Page Unavailable
                        </h2>
                        <p className="text-sm text-stone-600 dark:text-stone-400 mb-6">
                            {error ||
                                "This terms page has not been published yet."}
                        </p>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-xs px-7 py-3.5 rounded-xl hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                        >
                            <ArrowLeft size={16} /> Back to Home
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-6 sm:p-10 md:p-12 shadow-xs dark:shadow-none transition-colors duration-300">
                        {/* টপ মেটা বার */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-stone-200 dark:border-white/10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#ce893b]/15 dark:bg-[#ce893b]/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b]">
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#b87328] dark:text-[#ce893b]">
                                        Terms of Service
                                        {pageData.version ? ` • v${pageData.version}` : ""}
                                    </p>
                                    <h2 className="text-lg font-black text-stone-900 dark:text-white">
                                        {pageData.title}
                                    </h2>
                                </div>
                            </div>

                            {(pageData.effectiveDate || pageData.updatedAt) && (
                                <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400 bg-[#faf8f5] dark:bg-white/5 px-3.5 py-2 rounded-xl border border-stone-200 dark:border-white/10">
                                    <Calendar
                                        size={14}
                                        className="text-[#b87328] dark:text-[#ce893b]"
                                    />
                                    <span>
                                        {pageData.effectiveDate
                                            ? `Effective: ${pageData.effectiveDate}`
                                            : `Last Updated: ${pageData.updatedAt}`}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* বডি কন্টেন্ট */}
                        {hasHtml ? (
                            <article
                                className="prose prose-stone dark:prose-invert prose-lg max-w-none prose-headings:text-stone-900 dark:prose-headings:text-white prose-headings:font-black prose-p:text-stone-600 dark:prose-p:text-stone-400 prose-p:leading-relaxed prose-li:text-stone-600 dark:prose-li:text-stone-400 prose-a:text-[#b87328] dark:prose-a:text-[#ce893b] prose-strong:text-stone-900 dark:prose-strong:text-white"
                                dangerouslySetInnerHTML={{
                                    __html: pageData.content,
                                }}
                            />
                        ) : (
                            <div className="text-base text-stone-600 dark:text-stone-400 leading-relaxed whitespace-pre-line">
                                {pageData.content}
                            </div>
                        )}

                        {/* অন্যান্য লিগ্যাল পেজ লিংক */}
                        <div className="mt-12 pt-8 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-3">
                                <Link
                                    href="/privacy"
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#faf8f5] dark:bg-white/5 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                                >
                                    <ShieldCheck size={14} /> Privacy Policy
                                </Link>
                                <Link
                                    href="/refund"
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#faf8f5] dark:bg-white/5 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                                >
                                    <RotateCcw size={14} /> Refund Policy
                                </Link>
                            </div>

                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#b87328] dark:text-[#ce893b] hover:underline"
                            >
                                <ArrowLeft size={14} /> Back to Home
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}