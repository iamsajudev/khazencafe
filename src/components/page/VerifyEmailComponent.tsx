"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
    CheckCircle2,
    AlertCircle,
    MailCheck,
    ArrowRight,
    Loader2,
} from "lucide-react";

const API_BASE = "https://admin.khazencafe.com/api/v1";

function parseJsonSafely(text: string): unknown {
    const trimmed = text.trim();
    if (!trimmed || trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
        return null;
    }
    try {
        return JSON.parse(trimmed);
    } catch {
        return null;
    }
}

export default function VerifyEmailComponent({
    id: propId,
    hash: propHash,
}: {
    id?: string;
    hash?: string;
}) {
    const params = useParams<{ id?: string; hash?: string }>();
    const searchParams = useSearchParams();

    const id = propId || params?.id || searchParams.get("id") || "";
    const hash = propHash || params?.hash || searchParams.get("hash") || "";

    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("Verifying your email address...");

    useEffect(() => {
        if (!id || !hash) {
            queueMicrotask(() => {
                setStatus("error");
                setMessage("Invalid or incomplete email verification link.");
            });
            return;
        }

        let active = true;

        const verify = async () => {
            setStatus("loading");
            setMessage("Verifying your email address...");

            const query = new URLSearchParams();
            const expires = searchParams.get("expires");
            const signature = searchParams.get("signature");
            if (expires) query.set("expires", expires);
            if (signature) query.set("signature", signature);

            const qs = query.toString();
            const url = `${API_BASE}/auth/email/verify/${encodeURIComponent(
                id
            )}/${encodeURIComponent(hash)}${qs ? `?${qs}` : ""}`;

            try {
                const res = await fetch(url, {
                    method: "GET",
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });

                const rawText = await res.text();
                const json = parseJsonSafely(rawText);

                if (!active) return;

                if (res.ok) {
                    setStatus("success");
                    setMessage(
                        typeof (json as Record<string, unknown>)?.message === "string"
                            ? (json as Record<string, unknown>).message as string
                            :
                            "Your email address has been verified successfully!"
                    );
                } else {
                    setStatus("error");
                    setMessage(
                        typeof (json as Record<string, unknown>)?.message === "string"
                            ? (json as Record<string, unknown>).message as string
                            :
                            "This verification link is invalid or has expired."
                    );
                }
            } catch {
                if (!active) return;
                setStatus("error");
                setMessage("Could not verify your email right now. Please try again.");
            }
        };

        verify();
        return () => {
            active = false;
        };
    }, [id, hash, searchParams]);

    return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white flex items-center justify-center px-4 py-16 transition-colors duration-300">
            <div className="w-full max-w-md bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-8 text-center shadow-xs dark:shadow-none">
                <div className="w-16 h-16 rounded-2xl bg-[#ce893b]/15 dark:bg-[#ce893b]/10 flex items-center justify-center mx-auto mb-6 text-[#b87328] dark:text-[#ce893b]">
                    {status === "loading" && (
                        <Loader2 size={28} className="animate-spin" />
                    )}
                    {status === "success" && <MailCheck size={28} />}
                    {status === "error" && (
                        <AlertCircle
                            size={28}
                            className="text-red-600 dark:text-red-400"
                        />
                    )}
                </div>

                <h1 className="text-2xl font-black mb-2">
                    {status === "loading"
                        ? "Verifying Email"
                        : status === "success"
                          ? "Email Verified"
                          : "Verification Failed"}
                </h1>

                <div
                    className={`mt-4 mb-8 p-4 rounded-xl text-sm flex items-start gap-2.5 text-left ${
                        status === "success"
                            ? "bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-400"
                            : status === "error"
                              ? "bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400"
                              : "bg-[#faf8f5] dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-600 dark:text-stone-400"
                    }`}
                >
                    {status === "success" && (
                        <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                    )}
                    <span>{message}</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        href="/login"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black font-bold uppercase tracking-wider text-xs px-7 py-3.5 rounded-xl transition-colors"
                    >
                        Go to Login <ArrowRight size={15} />
                    </Link>
                    <Link
                        href="/"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#faf8f5] dark:bg-white/5 border border-stone-200 dark:border-white/10 text-stone-800 dark:text-stone-200 hover:border-[#ce893b] font-bold uppercase tracking-wider text-xs px-6 py-3.5 rounded-xl transition-colors"
                    >
                        Home
                    </Link>
                </div>
            </div>
        </div>
    );
}