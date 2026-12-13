"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageSquare } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CONTACT_INFO = [
    {
        icon: MapPin,
        title: "Visit Us",
        details: "123 Coffee Street, NY 10001, USA",
        action: "Get Directions",
        link: "https://maps.google.com",
    },
    {
        icon: Phone,
        title: "Call Us",
        details: "(208) 555-0112",
        action: "Call Now",
        link: "tel:+12085550112",
    },
    {
        icon: Mail,
        title: "Email Us",
        details: "hello@khazencafe.com",
        action: "Send Email",
        link: "mailto:hello@khazencafe.com",
    },
    {
        icon: Clock,
        title: "Opening Hours",
        details: "Mon - Sun: 8:00 AM - 11:00 PM",
        action: "View Schedule",
        link: "#",
    },
];

export default function ContactPageComponent() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    useGSAP(
        () => {
            // ইনফো কার্ড অ্যানিমেশন
            gsap.from(".contact-info-card", {
                y: 40,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".contact-info-grid",
                    start: "top 85%",
                },
            });

            // ফর্ম এবং ম্যাপ অ্যানিমেশন
            gsap.from(".contact-form-wrapper", {
                x: -50,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".contact-main",
                    start: "top 80%",
                },
            });

            gsap.from(".contact-map-wrapper", {
                x: 50,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: ".contact-main",
                    start: "top 80%",
                },
            });
        },
        { scope: containerRef }
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitted(true);
        setTimeout(() => setIsSubmitted(false), 5000);
    };

    return (
        <div ref={containerRef} className="bg-[#0a0a0a] min-h-screen pb-24">
            <PageHeader
                title="Get in Touch"
                subtitle="Have a question, feedback, or just want to say hello? We'd love to hear from you."
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
                bgImage="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1400px] mx-auto px-4 md:px-8 mt-16">

                {/* কন্টাক্ট ইনফো কার্ড */}
                <div className="contact-info-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
                    {CONTACT_INFO.map((info, idx) => (
                        <div
                            key={idx}
                            className="contact-info-card group bg-[#121212] border border-white/5 rounded-2xl p-6 hover:border-[#ce893b]/40 transition-colors duration-300"
                        >
                            <div className="w-12 h-12 rounded-xl bg-[#ce893b]/10 flex items-center justify-center text-[#ce893b] mb-6 group-hover:bg-[#ce893b] group-hover:text-black transition-all duration-300">
                                <info.icon size={22} />
                            </div>
                            <h3 className="text-white font-bold text-lg mb-2">{info.title}</h3>
                            <p className="text-stone-400 text-sm mb-4">{info.details}</p>
                            <a
                                href={info.link}
                                target={info.link.startsWith("http") ? "_blank" : undefined}
                                rel={info.link.startsWith("http") ? "noopener noreferrer" : undefined}
                                className="text-[#ce893b] text-xs font-bold uppercase tracking-wider hover:text-white transition-colors flex items-center gap-1"
                            >
                                {info.action} <span className="text-lg leading-none">→</span>
                            </a>
                        </div>
                    ))}
                </div>

                {/* ফর্ম এবং ম্যাপ */}
                <div className="contact-main grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">

                    {/* বাম দিক: ফর্ম */}
                    <div className="contact-form-wrapper bg-[#121212] border border-white/5 rounded-3xl p-8 md:p-10 relative overflow-hidden">
                        {/* গোল্ডেন গ্লো */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ce893b]/10 blur-[80px] rounded-full pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-2">
                                <MessageSquare className="text-[#ce893b]" size={24} />
                                <h2 className="text-3xl font-black text-white">Send a Message</h2>
                            </div>
                            <p className="text-stone-400 text-sm mb-8">Fill out the form below and our team will get back to you within 24 hours.</p>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Full Name</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="John Doe"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Email Address</label>
                                        <input
                                            type="email"
                                            required
                                            placeholder="john@example.com"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Subject</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="How can we help you?"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Message</label>
                                    <textarea
                                        required
                                        rows={4}
                                        placeholder="Write your message here..."
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors resize-none"
                                    ></textarea>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full flex items-center justify-center gap-2 bg-[#ce893b] hover:bg-white text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl transition-all duration-300"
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
                    <div className="contact-map-wrapper relative rounded-3xl overflow-hidden border border-white/5 min-h-[400px]">
                        {/* গুগল ম্যাপ এম্বেড (আপনি চাইলে আপনার লোকেশন অনুযায়ী পরিবর্তন করতে পারেন) */}
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.15830869428!2d-74.119763973046!3d40.69766374874431!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2sbd!4v1690000000000!5m2!1sen!2sbd"
                            width="100%"
                            height="100%"
                            style={{ border: 0, minHeight: "100%" }}
                            allowFullScreen={false}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="absolute inset-0 grayscale-[50%] contrast-[1.2] opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
                        ></iframe>
                    </div>

                </div>
            </div>
        </div>
    );
}