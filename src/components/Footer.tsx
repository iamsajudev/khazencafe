"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Facebook,
  Instagram,
  Twitter,
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  CheckCircle2,
  Send,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const QUICK_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Our Menu", href: "/menu" },
  { label: "Latest Blog", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
];

const SUPPORT_LINKS = [
  { label: "FAQ", href: "/faq" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Track Order", href: "/tracking" },
];

const CONTACT_ITEMS = [
  { icon: MapPin, text: "123 Coffee Street, NY", href: "https://maps.google.com" },
  { icon: Phone, text: "(208) 555-0112", href: "tel:+12085550112" },
  { icon: Mail, text: "hello@khazencafe.com", href: "mailto:hello@khazencafe.com" },
];

const SOCIAL_LINKS = [
  { name: "Facebook", icon: Facebook, href: "https://facebook.com" },
  { name: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { name: "Twitter", icon: Twitter, href: "https://twitter.com" },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");

  useGSAP(
    () => {
      if (!footerRef.current) return;

      // Staggered entrance for footer columns on scroll
      gsap.fromTo(
        ".footer-col",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 90%",
            once: true,
          },
        }
      );

      // Subtle floating motion on ambient glow (গোল্ডেন গ্লো)
      gsap.to(".footer-glow", {
        scale: 1.15,
        opacity: 0.85,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: footerRef }
  );

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !trimmed.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-700 dark:text-stone-300 border-t border-stone-200 dark:border-white/10 overflow-hidden font-sans transition-colors duration-300"
    >
      {/* গোল্ডেন অ্যাম্বিয়েন্ট গ্লো */}
      <div
        aria-hidden="true"
        className="footer-glow pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-64 rounded-full bg-[#ce893b]/15 dark:bg-[#ce893b]/10 blur-[100px]"
      />

      <div className="relative max-w-[1400px] mx-auto px-6 md:px-8 pt-20 pb-10">
        {/* --- লোগো এবং কন্টাক্ট (সেন্টার করা) --- */}
        <div className="footer-col flex flex-col items-center justify-center text-center border-b border-stone-200 dark:border-white/10 pb-12 mb-12 space-y-6">
          <Link href="/" className="flex items-center justify-center relative group">
            <div className="relative w-[200px] h-[60px] md:w-[240px] md:h-[140px] flex justify-center items-center transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/KhazenCaffeLogo.png"
                alt="Khazen Cafe Logo"
                fill
                priority
                className="object-contain dark:hidden"
              />
              <Image
                src="/logo-white.png"
                alt="Khazen Cafe Logo"
                fill
                priority
                className="object-contain hidden dark:block"
              />
            </div>
          </Link>

          <p className="text-[15px] text-stone-600 dark:text-stone-400 leading-relaxed max-w-xl font-normal dark:font-light">
            Experience the best coffee and pastries in town. Freshly brewed, baked
            with love every single day. Crafted for those who appreciate the finer
            things.
          </p>

          {/* কন্টাক্ট আইটেম রো (সেন্টার করা) */}
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 pt-4">
            {CONTACT_ITEMS.map(({ icon: Icon, text, href }) => (
              <a
                key={text}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex items-center gap-3 text-stone-700 hover:text-[#b87328] dark:text-stone-300 dark:hover:text-[#ce893b] transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] group-hover:bg-[#ce893b] group-hover:text-black group-hover:border-[#ce893b] transition-all duration-300 shadow-xs dark:shadow-none">
                  <Icon size={16} />
                </span>
                <span className="tracking-wide text-sm">{text}</span>
              </a>
            ))}
          </div>
        </div>

        {/* --- মূল ফুটার লিংকসমূহ --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-16">
          {/* Quick Links */}
          <div className="footer-col text-center md:text-left">
            <h3 className="text-stone-900 dark:text-white font-bold text-sm tracking-[0.2em] uppercase mb-6">
              Quick Links
            </h3>
            <ul className="space-y-3.5 text-[15px]">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-stone-600 hover:text-[#b87328] dark:text-stone-400 dark:hover:text-[#ce893b] transition-colors"
                  >
                    <span className="group-hover:translate-x-1 transition-transform duration-300">
                      {link.label}
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-[#b87328] dark:text-[#ce893b] transition-all duration-300"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="footer-col text-center md:text-left">
            <h3 className="text-stone-900 dark:text-white font-bold text-sm tracking-[0.2em] uppercase mb-6">
              Support
            </h3>
            <ul className="space-y-3.5 text-[15px]">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-stone-600 hover:text-[#b87328] dark:text-stone-400 dark:hover:text-[#ce893b] transition-colors"
                  >
                    <span className="group-hover:translate-x-1 transition-transform duration-300">
                      {link.label}
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-[#b87328] dark:text-[#ce893b] transition-all duration-300"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Socials */}
          <div className="footer-col text-center md:text-left space-y-5">
            <h3 className="text-stone-900 dark:text-white font-bold text-sm tracking-[0.2em] uppercase">
              Newsletter
            </h3>
            <p className="text-[15px] text-stone-600 dark:text-stone-400 leading-relaxed font-normal dark:font-light">
              Subscribe to get fresh roast alerts, seasonal bakes, and member
              offers directly to your inbox.
            </p>

            <form onSubmit={handleSubscribe} noValidate className="space-y-3">
              <div className="flex items-center p-1.5 rounded-none bg-white dark:bg-white/5 border border-stone-300 dark:border-white/10 focus-within:border-[#ce893b] transition-colors duration-300 shadow-xs dark:shadow-none">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="Your email address"
                  aria-label="Your email address"
                  className="w-full bg-transparent px-4 py-2.5 text-sm text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 outline-none"
                />
                <button
                  type="submit"
                  data-no-loader
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black text-sm font-bold uppercase tracking-wider shrink-0 transition-all duration-300 cursor-pointer"
                >
                  <span>Subscribe</span>
                  <Send size={14} />
                </button>
              </div>

              {error && (
                <p className="text-xs text-rose-600 dark:text-rose-400 pl-1 text-left">
                  {error}
                </p>
              )}
              {subscribed && (
                <p className="inline-flex items-center gap-1.5 text-xs text-[#b87328] dark:text-[#ce893b] pl-1 font-medium">
                  <CheckCircle2 size={14} />
                  <span>Welcome to the Khazen Cafe circle!</span>
                </p>
              )}
            </form>

            {/* Social Icons */}
            <div className="flex items-center justify-center md:justify-start gap-3 pt-3">
              {SOCIAL_LINKS.map(({ name, icon: Icon, href }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="w-11 h-11 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:-translate-y-1 active:scale-95 hover:bg-[#ce893b] hover:border-[#ce893b] hover:text-black transition-all duration-300 shadow-xs dark:shadow-none"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-stone-200 dark:border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 tracking-wide">
          <p>&copy; {new Date().getFullYear()} Khazen Cafe. All rights reserved.</p>
          <p className="text-stone-500">
            Crafted with{" "}
            <span className="text-[#b87328] dark:text-[#ce893b]">♥</span> for
            coffee lovers
          </p>
        </div>
      </div>
    </footer>
  );
}