"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  MessageCircle,
  Globe,
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  CheckCircle2,
  Send,
  type LucideIcon,
} from "lucide-react";
import {
  fetchSiteSettings,
  type FooterSectionItem,
  type SiteSettings,
} from "@/lib/settings";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function resolveSocialIcon(iconClass: string): LucideIcon {
  const normalized = iconClass.toLowerCase();
  if (normalized.includes("facebook")) return Facebook;
  if (normalized.includes("instagram")) return Instagram;
  if (normalized.includes("twitter") || normalized.includes("x-twitter")) return Twitter;
  if (normalized.includes("youtube")) return Youtube;
  if (normalized.includes("whatsapp")) return MessageCircle;
  return Globe;
}

function getActiveFooterSections(sections?: FooterSectionItem[]): FooterSectionItem[] {
  if (!Array.isArray(sections)) return [];
  return sections.filter(
    (section) =>
      Boolean(section?.title?.trim()) &&
      Array.isArray(section.links) &&
      section.links.length > 0
  );
}

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const data = await fetchSiteSettings();
        if (active && data) {
          setSettings(data);
        }
      } catch (err) {
        console.error("Failed to load footer settings:", err);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      if (!footerRef.current) return;

      gsap.fromTo(
        ".footer-col",
        { y: 24, opacity: 1 },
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

  const lightLogo = settings?.branding?.site_logo_black || "";
  const darkLogo = settings?.branding?.site_logo_white || "";
  const brandName = settings?.website_name || settings?.site_title || "";

  const addresses = settings?.contact?.addresses ?? [];
  const phones = settings?.contact?.phones ?? [];
  const emails = settings?.contact?.emails ?? [];
  const activeSections = getActiveFooterSections(settings?.footer_sections);
  const socialLinks = settings?.social_links ?? [];

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-700 dark:text-stone-300 border-t border-stone-200 dark:border-white/10 overflow-hidden font-sans transition-colors duration-300"
    >
      <div
        aria-hidden="true"
        className="footer-glow pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-64 rounded-full bg-[#ce893b]/15 dark:bg-[#ce893b]/10 blur-[100px]"
      />

      <div className="relative max-w-[1400px] mx-auto px-6 md:px-8 pt-20 pb-10">
        {/* --- Brand & Contact --- */}
        <div className="footer-col flex flex-col items-center justify-center text-center border-b border-stone-200 dark:border-white/10 pb-12 mb-12 space-y-6">
          {(lightLogo || darkLogo || brandName) && (
            <Link href="/" className="flex items-center justify-center relative group">
              {lightLogo || darkLogo ? (
                <div className="relative w-[200px] h-[60px] md:w-[240px] md:h-[140px] flex justify-center items-center transition-transform duration-300 group-hover:scale-105">
                  {lightLogo && (
                    <Image
                      src={lightLogo}
                      alt={brandName || "Logo"}
                      fill
                      priority
                      className={
                        darkLogo
                          ? "object-contain dark:hidden"
                          : "object-contain"
                      }
                    />
                  )}
                  {darkLogo && (
                    <Image
                      src={darkLogo}
                      alt={brandName || "Logo"}
                      fill
                      priority
                      className={
                        lightLogo
                          ? "object-contain hidden dark:block"
                          : "object-contain"
                      }
                    />
                  )}
                </div>
              ) : (
                <span className="text-2xl font-bold tracking-wide text-stone-900 dark:text-white">
                  {brandName}
                </span>
              )}
            </Link>
          )}

          {settings?.footer_description && (
            <p className="text-[15px] text-stone-600 dark:text-stone-400 leading-relaxed max-w-xl font-normal dark:font-light">
              {settings.footer_description}
            </p>
          )}

          {(addresses.length > 0 || phones.length > 0 || emails.length > 0) && (
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 pt-4">
              {addresses.map((item, idx) => {
                const displayText = item.address
                  ? `${item.address}${item.title ? `, ${item.title}` : ""}`
                  : item.title;

                return (
                  <a
                    key={`addr-${idx}-${displayText}`}
                    href={`https://maps.google.com/?q=${encodeURIComponent(displayText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 text-stone-700 hover:text-[#b87328] dark:text-stone-300 dark:hover:text-[#ce893b] transition-colors"
                  >
                    <span className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] group-hover:bg-[#ce893b] group-hover:text-black group-hover:border-[#ce893b] transition-all duration-300 shadow-xs dark:shadow-none">
                      <MapPin size={16} />
                    </span>
                    <span className="tracking-wide text-sm">{displayText}</span>
                  </a>
                );
              })}

              {phones.map((item, idx) => {
                const phoneNumber = item.phone || item.title;
                const telHref = `tel:${phoneNumber.replace(/[^+\d]/g, "")}`;

                return (
                  <a
                    key={`phone-${idx}-${phoneNumber}`}
                    href={telHref}
                    className="group flex items-center gap-3 text-stone-700 hover:text-[#b87328] dark:text-stone-300 dark:hover:text-[#ce893b] transition-colors"
                  >
                    <span className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] group-hover:bg-[#ce893b] group-hover:text-black group-hover:border-[#ce893b] transition-all duration-300 shadow-xs dark:shadow-none">
                      <Phone size={16} />
                    </span>
                    <span className="tracking-wide text-sm">{phoneNumber}</span>
                  </a>
                );
              })}

              {emails.map((item, idx) => (
                <a
                  key={`email-${idx}-${item.email}`}
                  href={`mailto:${item.email}`}
                  className="group flex items-center gap-3 text-stone-700 hover:text-[#b87328] dark:text-stone-300 dark:hover:text-[#ce893b] transition-colors"
                >
                  <span className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] group-hover:bg-[#ce893b] group-hover:text-black group-hover:border-[#ce893b] transition-all duration-300 shadow-xs dark:shadow-none">
                    <Mail size={16} />
                  </span>
                  <span className="tracking-wide text-sm">{item.email}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* --- Dynamic Footer Sections + Newsletter --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pb-16">
          {activeSections.map((section, sectionIdx) => (
            <div
              key={`sec-${sectionIdx}-${section.title}`}
              className="footer-col text-center md:text-left"
            >
              <h3 className="text-stone-900 dark:text-white font-bold text-sm tracking-[0.2em] uppercase mb-6">
                {section.title}
              </h3>
              <ul className="space-y-3.5 text-[15px]">
                {section.links.map((link, linkIdx) => {
                  const isExternal = /^https?:\/\//i.test(link.url);

                  return (
                    <li key={`link-${sectionIdx}-${linkIdx}-${link.url}`}>
                      {isExternal ? (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-2 text-stone-600 hover:text-[#b87328] dark:text-stone-400 dark:hover:text-[#ce893b] transition-colors"
                        >
                          <span className="group-hover:translate-x-1 transition-transform duration-300">
                            {link.title}
                          </span>
                          <ArrowUpRight
                            size={14}
                            className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-[#b87328] dark:text-[#ce893b] transition-all duration-300"
                          />
                        </a>
                      ) : (
                        <Link
                          href={link.url}
                          className="group inline-flex items-center gap-2 text-stone-600 hover:text-[#b87328] dark:text-stone-400 dark:hover:text-[#ce893b] transition-colors"
                        >
                          <span className="group-hover:translate-x-1 transition-transform duration-300">
                            {link.title}
                          </span>
                          <ArrowUpRight
                            size={14}
                            className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-[#b87328] dark:text-[#ce893b] transition-all duration-300"
                          />
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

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
                  <span>
                    Subscribed{brandName ? ` to ${brandName}` : ""}!
                  </span>
                </p>
              )}
            </form>

            {socialLinks.length > 0 && (
              <div className="flex items-center justify-center md:justify-start gap-3 pt-3">
                {socialLinks.map((item, idx) => {
                  const Icon = resolveSocialIcon(item.icon_class || "");
                  const label =
                    item.icon_class
                      ?.replace(/^fa[bslr]?\s+fa-/i, "")
                      .replace(/-/g, " ") || `Social ${idx + 1}`;

                  return (
                    <a
                      key={`social-${idx}-${item.url}`}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="w-11 h-11 rounded-full bg-white dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:-translate-y-1 active:scale-95 hover:bg-[#ce893b] hover:border-[#ce893b] hover:text-black transition-all duration-300 shadow-xs dark:shadow-none"
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        {(settings?.copyright_text || settings?.developer?.text) && (
          <div className="border-t border-stone-200 dark:border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 tracking-wide">
            {settings?.copyright_text ? (
              <p>{settings.copyright_text}</p>
            ) : (
              <span />
            )}

            {settings?.developer?.text && (
              settings.developer.url ? (
                <a
                  href={settings.developer.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-500 hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                >
                  {settings.developer.text}
                </a>
              ) : (
                <p className="text-stone-500">{settings.developer.text}</p>
              )
            )}
          </div>
        )}
      </div>
    </footer>
  );
}