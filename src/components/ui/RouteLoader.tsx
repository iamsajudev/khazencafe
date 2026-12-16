"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

function RouteLoaderContent() {
    const pathname = usePathname();
    const [isNavigating, setIsNavigating] = useState(false);

    // Route pathname change hole loader off
    useEffect(() => {
        queueMicrotask(() => setIsNavigating(false));
    }, [pathname]);

    // Internal link click korlei instant loader show
    useEffect(() => {
        let safetyTimer: ReturnType<typeof setTimeout> | null = null;

        const startLoader = () => {
            setIsNavigating(true);
            if (safetyTimer) clearTimeout(safetyTimer);
            safetyTimer = setTimeout(() => {
                setIsNavigating(false);
            }, 4000);
        };

        const handleClick = (event: MouseEvent) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            const target = event.target as HTMLElement | null;
            if (!target || target.closest("[data-no-loader]")) {
                return;
            }

            const anchor = target.closest("a");
            if (!anchor) return;

            if (
                anchor.target === "_blank" ||
                anchor.hasAttribute("download") ||
                anchor.hasAttribute("data-no-loader")
            ) {
                return;
            }

            const href = anchor.getAttribute("href");
            if (
                !href ||
                href === "#" ||
                href.startsWith("#") ||
                href.startsWith("mailto:") ||
                href.startsWith("tel:") ||
                href.startsWith("javascript:")
            ) {
                return;
            }

            try {
                const url = new URL(href, window.location.origin);
                if (url.origin !== window.location.origin) return;

                // Sudhu onno pathname-e gele loader show korbe (same page / modal / query-te na)
                if (url.pathname !== window.location.pathname) {
                    startLoader();
                }
            } catch {
                // Invalid URL ignore
            }
        };

        document.addEventListener("click", handleClick, true);
        return () => {
            document.removeEventListener("click", handleClick, true);
            if (safetyTimer) clearTimeout(safetyTimer);
        };
    }, []);

    if (!isNavigating) return null;

    return (
        <div
            aria-live="polite"
            aria-label="Loading page"
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0a0a0a]/85 backdrop-blur-md transition-opacity duration-200"
        >
            <div className="fixed top-0 left-0 right-0 h-[3px] bg-white/10 overflow-hidden">
                <div className="h-full w-1/2 bg-gradient-to-r from-[#ce893b]/40 via-[#ce893b] to-[#f3c68f] animate-pulse" />
            </div>

            <div className="relative flex items-center justify-center">
                <div className="h-16 w-16 rounded-full border-2 border-[#ce893b]/20" />
                <div className="absolute h-16 w-16 rounded-full border-2 border-transparent border-t-[#ce893b] border-r-[#ce893b]/60 animate-spin" />
                <div className="absolute h-3 w-3 rounded-full bg-[#ce893b] shadow-[0_0_16px_#ce893b]" />
            </div>

            <p className="mt-4 text-xs font-bold uppercase tracking-[0.28em] text-[#ce893b]">
                Khazen Cafe
            </p>
        </div>
    );
}

export default function RouteLoader() {
    return (
        <Suspense fallback={null}>
            <RouteLoaderContent />
        </Suspense>
    );
}