"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { Truck, ChevronDown, Check, Globe, Loader2 } from "lucide-react";

type LangCode =
    | "en"
    | "bn"
    | "ar"
    | "es"
    | "fr"
    | "de"
    | "hi"
    | "tr"
    | "ja"
    | "zh-CN";

type CurrencyCode = "USD" | "BDT" | "EUR" | "AED";

const LANGUAGES: { code: LangCode; label: string; name: string }[] = [
    { code: "en", label: "EN", name: "English" },
    { code: "bn", label: "BN", name: "বাংলা" },
    { code: "ar", label: "AR", name: "العربية" },
    { code: "es", label: "ES", name: "Español" },
    { code: "fr", label: "FR", name: "Français" },
    { code: "de", label: "DE", name: "Deutsch" },
    { code: "hi", label: "HI", name: "हिन्दी" },
    { code: "tr", label: "TR", name: "Türkçe" },
    { code: "ja", label: "JA", name: "日本語" },
    { code: "zh-CN", label: "ZH", name: "中文" },
];

const INCLUDED_LANGUAGES = LANGUAGES.map((l) => l.code).join(",");

const CURRENCIES: { code: CurrencyCode; label: string }[] = [
    { code: "USD", label: "USD ($)" },
    { code: "BDT", label: "BDT (৳)" },
    { code: "EUR", label: "EUR (€)" },
    { code: "AED", label: "AED" },
];

function getCookieVariants(
    name: string,
    value: string,
    expires?: string
): string[] {
    if (typeof window === "undefined") return [];
    const hostname = window.location.hostname;
    const parts = hostname.split(".").filter(Boolean);
    const rootDomain = parts.length >= 2 ? `.${parts.slice(-2).join(".")}` : "";
    const expPart = expires ? `; expires=${expires}` : "; max-age=31536000";

    const variants = [`${name}=${value}; path=/${expPart}`];
    if (hostname) {
        variants.push(`${name}=${value}; domain=${hostname}; path=/${expPart}`);
    }
    if (rootDomain && !rootDomain.startsWith(".localhost")) {
        variants.push(`${name}=${value}; domain=${rootDomain}; path=/${expPart}`);
    }
    return variants;
}

function syncTranslateCookie(lang: LangCode) {
    if (typeof document === "undefined") return;

    const expiredVariants = getCookieVariants(
        "googtrans",
        "",
        "Thu, 01 Jan 1970 00:00:00 GMT"
    );
    for (const v of expiredVariants) {
        document.cookie = v;
    }

    const cookieValue = lang === "en" ? "/en/en" : `/en/${lang}`;
    const activeVariants = getCookieVariants("googtrans", cookieValue);
    for (const v of activeVariants) {
        document.cookie = v;
    }
}

function readCookieLanguage(): LangCode {
    if (typeof document === "undefined") return "en";
    const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
    if (!match?.[1]) return "en";
    const parts = decodeURIComponent(match[1]).split("/").filter(Boolean);
    const target = parts[parts.length - 1] as LangCode | undefined;
    if (target === "en") return "en";
    return target && LANGUAGES.some((l) => l.code === target) ? target : "en";
}

function applyTranslateCombo(lang: LangCode): boolean {
    const selectEl = document.querySelector<HTMLSelectElement>("select.goog-te-combo");
    if (!selectEl) return false;

    const candidateValues = lang === "en" ? ["en", ""] : [lang];
    for (const val of candidateValues) {
        const matchedOption = Array.from(selectEl.options).find(
            (opt) => opt.value === val
        );
        if (matchedOption) {
            selectEl.value = matchedOption.value;
            selectEl.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
        }
    }

    return false;
}

export default function TopBarControls() {
    const [openMenu, setOpenMenu] = useState<"lang" | "currency" | null>(null);
    const [lang, setLang] = useState<LangCode>("en");
    const [currency, setCurrency] = useState<CurrencyCode>("USD");
    const [isSwitching, setIsSwitching] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const retryTimerRef = useRef<number | null>(null);

    const ensureScriptLoaded = useCallback(() => {
        if (typeof document === "undefined" || typeof window === "undefined") return;
        if (document.getElementById("google-translate-script")) return;

        const googleWindow = window as Window & {
            googleTranslateElementInit?: () => void;
            google?: {
                translate?: {
                    TranslateElement: new (options: Record<string, unknown>, element: string) => unknown;
                };
            };
        };
        googleWindow.googleTranslateElementInit = () => {
            if (googleWindow.google?.translate?.TranslateElement) {
                new googleWindow.google.translate.TranslateElement(
                    {
                        pageLanguage: "en",
                        includedLanguages: INCLUDED_LANGUAGES,
                        autoDisplay: false,
                    },
                    "google_translate_element"
                );
            }
        };

        const script = document.createElement("script");
        script.id = "google-translate-script";
        script.src =
            "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
        script.async = true;
        document.body.appendChild(script);
    }, []);

    useEffect(() => {
        const cookieLang = readCookieLanguage();
        const savedLang =
            (window.localStorage.getItem("khazen_lang") as LangCode) || cookieLang;

        const resolvedLang = LANGUAGES.some((l) => l.code === savedLang)
            ? savedLang
            : "en";

        queueMicrotask(() => setLang(resolvedLang));
        window.localStorage.setItem("khazen_lang", resolvedLang);
        syncTranslateCookie(resolvedLang);

        const savedCur =
            (window.localStorage.getItem("khazen_currency") as CurrencyCode) || "USD";
        if (CURRENCIES.some((c) => c.code === savedCur)) {
            queueMicrotask(() => setCurrency(savedCur));
        }

        ensureScriptLoaded();

        return () => {
            if (retryTimerRef.current) {
                window.clearInterval(retryTimerRef.current);
            }
        };
    }, [ensureScriptLoaded]);

    useEffect(() => {
        window.localStorage.setItem("khazen_currency", currency);
        window.dispatchEvent(
            new CustomEvent("khazen:currency-change", { detail: currency })
        );
    }, [currency]);

    useEffect(() => {
        const handleOutsideClick = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setOpenMenu(null);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpenMenu(null);
        };
        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEsc);
        };
    }, []);

    const handleSelectLanguage = (nextLang: LangCode) => {
        setOpenMenu(null);
        setLang(nextLang);
        window.localStorage.setItem("khazen_lang", nextLang);
        syncTranslateCookie(nextLang);
        ensureScriptLoaded();
        window.dispatchEvent(
            new CustomEvent("khazen:language-change", { detail: nextLang })
        );

        if (retryTimerRef.current) {
            window.clearInterval(retryTimerRef.current);
            retryTimerRef.current = null;
        }

        setIsSwitching(true);

        if (applyTranslateCombo(nextLang)) {
            window.setTimeout(() => setIsSwitching(false), 300);
            return;
        }

        let attempts = 0;
        retryTimerRef.current = window.setInterval(() => {
            attempts += 1;
            const applied = applyTranslateCombo(nextLang);
            if (applied || attempts >= 25) {
                if (retryTimerRef.current) {
                    window.clearInterval(retryTimerRef.current);
                    retryTimerRef.current = null;
                }
                setIsSwitching(false);
            }
        }, 120);
    };

    const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

    return (
        <div
            ref={containerRef}
            className="flex items-center gap-4 text-stone-700 dark:text-stone-200 transition-colors duration-300"
        >
            {/* Hidden Google Translate mount point */}
            <div id="google_translate_element" className="hidden" />

            <Link
                href="/tracking-order"
                className="flex items-center gap-1.5 hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors cursor-pointer"
            >
                <Truck size={13} /> Tracking Orders
            </Link>

            <div className="flex items-center gap-3 border-l border-stone-300 dark:border-white/20 pl-4">
                {/* Language Dropdown */}
                <div className="relative notranslate">
                    <button
                        type="button"
                        data-no-loader
                        onClick={() =>
                            setOpenMenu((prev) => (prev === "lang" ? null : "lang"))
                        }
                        aria-expanded={openMenu === "lang"}
                        className="flex items-center gap-1.5 cursor-pointer hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors py-1"
                    >
                        <Globe size={12} className="text-[#b87328] dark:text-[#ce893b]" />
                        <span className="font-semibold">{currentLang.label}</span>
                        {isSwitching ? (
                            <Loader2 size={12} className="animate-spin" />
                        ) : (
                            <ChevronDown
                                size={12}
                                className={`transition-transform duration-200 ${
                                    openMenu === "lang" ? "rotate-180" : ""
                                }`}
                            />
                        )}
                    </button>

                    {openMenu === "lang" && (
                        <div className="absolute right-0 mt-2 w-48 overflow-y-auto bg-white dark:bg-[#141414] border border-stone-200 dark:border-white/15 rounded-xl shadow-2xl py-1.5 z-[999]">
                            {LANGUAGES.map((item) => {
                                const active = item.code === lang;
                                return (
                                    <button
                                        key={item.code}
                                        type="button"
                                        data-no-loader
                                        onClick={() => handleSelectLanguage(item.code)}
                                        className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                            active
                                                ? "bg-[#ce893b]/15 text-[#b87328] dark:text-[#ce893b] font-bold"
                                                : "text-stone-800 dark:text-stone-200 hover:bg-[#faf8f5] dark:hover:bg-white/10"
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5 truncate">
                                            <span className="font-bold uppercase text-[10px] w-7 text-center py-0.5 rounded bg-stone-100 dark:bg-white/10 text-stone-700 dark:text-stone-200 shrink-0">
                                                {item.label}
                                            </span>
                                            <span className="truncate">{item.name}</span>
                                        </span>
                                        {active && <Check size={13} className="shrink-0" />}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Currency Dropdown */}
                <div className="relative notranslate">
                    <button
                        type="button"
                        data-no-loader
                        onClick={() =>
                            setOpenMenu((prev) => (prev === "currency" ? null : "currency"))
                        }
                        aria-expanded={openMenu === "currency"}
                        className="flex items-center gap-1 cursor-pointer hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors py-1"
                    >
                        <span>{currency}</span>
                        <ChevronDown
                            size={12}
                            className={`transition-transform duration-200 ${
                                openMenu === "currency" ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    {openMenu === "currency" && (
                        <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-[#141414] border border-stone-200 dark:border-white/15 rounded-xl shadow-2xl py-1.5 z-[999]">
                            {CURRENCIES.map((item) => {
                                const active = item.code === currency;
                                return (
                                    <button
                                        key={item.code}
                                        type="button"
                                        data-no-loader
                                        onClick={() => {
                                            setCurrency(item.code);
                                            setOpenMenu(null);
                                        }}
                                        className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                            active
                                                ? "bg-[#ce893b]/15 text-[#b87328] dark:text-[#ce893b] font-bold"
                                                : "text-stone-800 dark:text-stone-200 hover:bg-[#faf8f5] dark:hover:bg-white/10"
                                        }`}
                                    >
                                        <span className="flex items-center gap-1.5">
                                            <Globe size={11} className="opacity-70" />
                                            <span>{item.label}</span>
                                        </span>
                                        {active && <Check size={13} />}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}