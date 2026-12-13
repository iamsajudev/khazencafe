"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    Send,
    CheckCircle2,
    MessageSquare,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface DayHours {
    start?: string | null;
    end?: string | null;
    closed?: string | number | boolean | null;
}

interface SiteInformationResponse {
    success?: boolean;
    settings?: {
        website_name?: string | null;
        site_title?: string | null;
        site_motto?: string | null;
        contact?: {
            emails?: { title?: string | null; email?: string | null }[];
            phones?: { title?: string | null; phone?: string | null }[];
            addresses?: { title?: string | null; address?: string | null }[];
            contact_person?: {
                name?: string | null;
                designation?: string | null;
                email?: string | null;
                phone?: string | null;
            }[];
        };
        social_links?: { icon_class?: string | null; url?: string | null }[];
        business_hours?: Record<string, DayHours> | null;
    };
}

interface ContactCardItem {
    icon: typeof MapPin;
    title: string;
    details: string;
    subDetails?: string;
    action: string;
    link: string;
    isExternal?: boolean;
}

const DAY_ORDER = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
] as const;

function formatTime12h(timeStr?: string | null): string {
    if (!timeStr) return "";
    const parts = String(timeStr).trim().split(":");
    if (parts.length < 2) return String(timeStr);
    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return String(timeStr);
    const period = hours >= 12 ? "PM" : "AM";
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${h12}:${String(minutes).padStart(2, "0")} ${period}`;
}

function summarizeBusinessHours(
    hours?: Record<string, DayHours> | null
): { summary: string; scheduleLines: string[] } {
    if (!hours || typeof hours !== "object") {
        return {
            summary: "Mon - Sun: 8:00 AM - 11:00 PM",
            scheduleLines: [],
        };
    }

    const scheduleLines: string[] = [];
    const openEntries: { day: string; range: string }[] = [];

    for (const day of DAY_ORDER) {
        const entry = hours[day];
        const label = day.charAt(0).toUpperCase() + day.slice(1);
        if (!entry) continue;

        const isClosed =
            String(entry.closed) === "1" || entry.closed === true;
        if (isClosed) {
            scheduleLines.push(`${label}: Closed`);
        } else {
            const startFmt = formatTime12h(entry.start);
            const endFmt = formatTime12h(entry.end);
            const range =
                startFmt && endFmt ? `${startFmt} - ${endFmt}` : "Open";
            scheduleLines.push(`${label}: ${range}`);
            openEntries.push({ day: label, range });
        }
    }

    if (openEntries.length === 0) {
        return {
            summary: "Check schedule below",
            scheduleLines,
        };
    }

    if (openEntries.length === 1) {
        const first = openEntries[0];
        return {
            summary: `${first.day}: ${first.range}`,
            scheduleLines,
        };
    }

    const first = openEntries[0];
    const last = openEntries[openEntries.length - 1];
    return {
        summary: `${first.day} - ${last.day}: ${first.range}`,
        scheduleLines,
    };
}

export default function ContactPageComponent() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [siteInfo, setSiteInfo] = useState<SiteInformationResponse | null>(null);
    const [showHoursModal, setShowHoursModal] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    useEffect(() => {
        let active = true;

        const loadSiteInfo = async () => {
            const endpoints = [
                "https://admin.khazencafe.com/api/v1/site-information",
                "/api/v1/site-information",
                "/api/site-information",
            ];

            for (const endpoint of endpoints) {
                try {
                    const res = await fetch(endpoint, { cache: "no-store" });
                    if (!res.ok) continue;
                    const json: SiteInformationResponse = await res.json();
                    if (active && json && (json.settings || json.success)) {
                        setSiteInfo(json);
                        return;
                    }
                } catch {
                    // Try next endpoint
                }
            }
        };

        loadSiteInfo();
        return () => {
            active = false;
        };
    }, []);

    const { contactCards, scheduleLines, mapQuery } = useMemo(() => {
        const settings = siteInfo?.settings;
        const contact = settings?.contact;

        const primaryAddressObj = contact?.addresses?.[0];
        const addressParts = [
            primaryAddressObj?.address,
            primaryAddressObj?.title,
        ]
            .map((s) => (s ? String(s).trim() : ""))
            .filter(Boolean);
        const formattedAddress =
            addressParts.length > 0
                ? addressParts.join(", ")
                : "123 Coffee Street, NY 10001, USA";

        const primaryPhoneObj = contact?.phones?.[0];
        const rawPhone = String(
            primaryPhoneObj?.phone || primaryPhoneObj?.title || "(208) 555-0112"
        ).trim();
        const telHref = `tel:${rawPhone.replace(/[^+\d]/g, "") || "+12085550112"}`;

        const primaryEmailObj = contact?.emails?.[0];
        const rawEmail = String(
            primaryEmailObj?.email || primaryEmailObj?.title || "hello@khazencafe.com"
        ).trim();
        const mailHref = `mailto:${rawEmail}`;

        const person = contact?.contact_person?.[0];
        const contactPersonNote = person?.name
            ? `Contact: ${person.name}${
                  person.designation && person.designation !== person.name
                      ? ` (${person.designation})`
                      : ""
              }`
            : undefined;

        const { summary, scheduleLines: lines } = summarizeBusinessHours(
            settings?.business_hours
        );

        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            formattedAddress
        )}`;

        const cards: ContactCardItem[] = [
            {
                icon: MapPin,
                title: "Visit Us",
                details: formattedAddress,
                subDetails: contactPersonNote,
                action: "Get Directions",
                link: mapsUrl,
                isExternal: true,
            },
            {
                icon: Phone,
                title: "Call Us",
                details: rawPhone,
                action: "Call Now",
                link: telHref,
            },
            {
                icon: Mail,
                title: "Email Us",
                details: rawEmail,
                action: "Send Email",
                link: mailHref,
            },
            {
                icon: Clock,
                title: "Opening Hours",
                details: summary,
                action: "View Schedule",
                link: "#opening-hours",
            },
        ];

        return {
            contactCards: cards,
            scheduleLines: lines,
            mapQuery: formattedAddress,
        };
    }, [siteInfo]);

    useGSAP(
        () => {
            gsap.fromTo(
                ".contact-info-card",
                { y: 32, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.75,
                    stagger: 0.1,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    scrollTrigger: {
                        trigger: ".contact-info-grid",
                        start: "top 85%",
                        once: true,
                    },
                }
            );

            gsap.fromTo(
                ".contact-form-wrapper",
                { x: -32, opacity: 0 },
                {
                    x: 0,
                    opacity: 1,
                    duration: 0.85,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    scrollTrigger: {
                        trigger: ".contact-main",
                        start: "top 82%",
                        once: true,
                    },
                }
            );

            gsap.fromTo(
                ".contact-map-wrapper",
                { x: 32, opacity: 0 },
                {
                    x: 0,
                    opacity: 1,
                    duration: 0.85,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                    scrollTrigger: {
                        trigger: ".contact-main",
                        start: "top 82%",
                        once: true,
                    },
                }
            );
        },
        { scope: containerRef }
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitted(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
        setTimeout(() => setIsSubmitted(false), 5000);
    };

    const mapEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(
        mapQuery
    )}&output=embed`;

    return (
        <div
            ref={containerRef}
            className="bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white min-h-screen pb-24 transition-colors duration-300"
        >
            <PageHeader
                title="Get in Touch"
                subtitle="Have a question, feedback, or just want to say hello? We'd love to hear from you."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
                bgImage="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1400px] mx-auto px-4 md:px-8 mt-16">
                {/* কন্টাক্ট ইনফো কার্ড */}
                <div className="contact-info-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
                    {contactCards.map((info, idx) => {
                        const IconComponent = info.icon;
                        const isScheduleCard = info.link === "#opening-hours";

                        return (
                            <div
                                key={idx}
                                className="contact-info-card group bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-2xl p-6 hover:border-[#ce893b]/60 shadow-xs hover:shadow-lg dark:shadow-none transition-all duration-300 flex flex-col"
                            >
                                <div className="w-12 h-12 rounded-xl bg-[#ce893b]/15 dark:bg-[#ce893b]/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] mb-6 group-hover:bg-[#ce893b] group-hover:text-black transition-all duration-300">
                                    <IconComponent size={22} />
                                </div>
                                <h3 className="text-stone-900 dark:text-white font-bold text-lg mb-2">
                                    {info.title}
                                </h3>
                                <p className="text-stone-600 dark:text-stone-400 text-sm mb-1">
                                    {info.details}
                                </p>
                                {info.subDetails && (
                                    <p className="text-stone-500 dark:text-stone-500 text-xs mb-3">
                                        {info.subDetails}
                                    </p>
                                )}

                                <div className="mt-auto pt-3">
                                    {isScheduleCard ? (
                                        <button
                                            type="button"
                                            data-no-loader
                                            onClick={() => setShowHoursModal((prev) => !prev)}
                                            className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold uppercase tracking-wider hover:text-stone-950 dark:hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
                                        >
                                            {showHoursModal ? "Hide Schedule" : info.action}{" "}
                                            <span className="text-lg leading-none">→</span>
                                        </button>
                                    ) : (
                                        <a
                                            href={info.link}
                                            target={info.isExternal ? "_blank" : undefined}
                                            rel={
                                                info.isExternal
                                                    ? "noopener noreferrer"
                                                    : undefined
                                            }
                                            className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold uppercase tracking-wider hover:text-stone-950 dark:hover:text-white transition-colors inline-flex items-center gap-1"
                                        >
                                            {info.action}{" "}
                                            <span className="text-lg leading-none">→</span>
                                        </a>
                                    )}
                                </div>

                                {isScheduleCard && showHoursModal && scheduleLines.length > 0 && (
                                    <div className="mt-4 pt-3 border-t border-stone-200 dark:border-white/10 space-y-1 text-xs text-stone-600 dark:text-stone-400">
                                        {scheduleLines.map((line) => (
                                            <p key={line}>{line}</p>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* ফর্ম এবং ম্যাপ */}
                <div className="contact-main grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
                    {/* বাম দিক: ফর্ম */}
                    <div className="contact-form-wrapper bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-3xl p-8 md:p-10 relative overflow-hidden shadow-xs dark:shadow-none transition-colors duration-300">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ce893b]/10 blur-[80px] rounded-full pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-2">
                                <MessageSquare
                                    className="text-[#b87328] dark:text-[#ce893b]"
                                    size={24}
                                />
                                <h2 className="text-3xl font-black text-stone-900 dark:text-white">
                                    Send a Message
                                </h2>
                            </div>
                            <p className="text-stone-600 dark:text-stone-400 text-sm mb-8">
                                Fill out the form below and our team will get back to you within
                                24 hours.
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Sazeduzzaman Saju"
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData({ ...formData, name: e.target.value })
                                            }
                                            className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            placeholder="szamansaju@gmail.com"
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({ ...formData, email: e.target.value })
                                            }
                                            className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        Subject
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="How can we help you?"
                                        value={formData.subject}
                                        onChange={(e) =>
                                            setFormData({ ...formData, subject: e.target.value })
                                        }
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        Message
                                    </label>
                                    <textarea
                                        required
                                        rows={4}
                                        placeholder="Write your message here..."
                                        value={formData.message}
                                        onChange={(e) =>
                                            setFormData({ ...formData, message: e.target.value })
                                        }
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors resize-none"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    data-no-loader
                                    className="w-full flex items-center justify-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl transition-all duration-300 cursor-pointer"
                                >
                                    {isSubmitted ? (
                                        <>
                                            <CheckCircle2 size={18} /> Message Sent!
                                        </>
                                    ) : (
                                        <>
                                            Send Message <Send size={16} />
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* ডান দিক: ম্যাপ */}
                    <div className="contact-map-wrapper relative rounded-3xl overflow-hidden bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 min-h-[420px] shadow-xs dark:shadow-none">
                        <iframe
                            title={`${siteInfo?.settings?.website_name || "Khazen Cafe"} Location`}
                            src={mapEmbedSrc}
                            width="100%"
                            height="100%"
                            style={{ border: 0, minHeight: "100%" }}
                            allowFullScreen={false}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="absolute inset-0 w-full h-full dark:grayscale-[40%] dark:contrast-[1.15] transition-all duration-500"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}