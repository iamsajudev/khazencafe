"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  Mail,
  ArrowUpRight,
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  User,
  LogOut,
  Package,
  Settings,
  UserCircle,
  LogIn,
  LayoutDashboard,
} from "lucide-react";
import ThemeToggle from "./ui/ThemeToggle";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useAuthStore } from "@/store/useAuthStore";
import TopBarControls from "./ui/TopBarControls";
import { fetchSiteSettings, type SiteSettings } from "@/lib/settings";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/about" },
  { label: "Shop", href: "/shop" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [whiteLogoError, setWhiteLogoError] = useState(false);
  const [blackLogoError, setBlackLogoError] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const { openCart, cartItems } = useCartStore();
  const { wishlistItems } = useWishlistStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const totalCartItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalWishlistItems = wishlistItems.length;

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      const data = await fetchSiteSettings();
      if (active && data) {
        setSettings(data);
        setWhiteLogoError(false);
        setBlackLogoError(false);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    queueMicrotask(() => setIsMounted(true));

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsUserDropdownOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    logout();
    setIsUserDropdownOpen(false);
  };

  const primaryPhone =
    settings?.contact?.phones?.[0]?.phone ||
    settings?.contact?.phones?.[0]?.title ||
    "";
  const primaryEmail = settings?.contact?.emails?.[0]?.email || "";
  const brandName = settings?.website_name || settings?.site_title || "";

  const lightLogo = !blackLogoError ? settings?.branding?.site_logo_black || "" : "";
  const darkLogo = !whiteLogoError ? settings?.branding?.site_logo_white || "" : "";

  return (
    <header className="fixed -top-0.5 left-0 w-full z-50 transition-all duration-300">
      {/* টপ বার */}
      <div
        className={`relative z-40 border-b text-[12px] transition-all duration-300 ${
          isScrolled
            ? "h-0 opacity-0 py-0 border-transparent overflow-hidden pointer-events-none"
            : "h-[36px] opacity-100 overflow-visible"
        } bg-gradient-to-r from-[#faf8f5] via-[#f5efe6] to-[#faf8f5] text-stone-700 border-stone-200/90 dark:from-[#0a0a0a] dark:via-[#0a0a0a] dark:to-[#0a0a0a] dark:text-gray-300 dark:border-white/10`}
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-full flex justify-between items-center relative z-40">
          <div className="flex items-center gap-6">
            {primaryPhone && (
              <a
                href={`tel:${primaryPhone.replace(/[^+\d]/g, "")}`}
                className="flex items-center gap-1.5 hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
              >
                <Phone size={13} /> {primaryPhone}
              </a>
            )}
            {primaryEmail && (
              <a
                href={`mailto:${primaryEmail}`}
                className="hidden sm:flex items-center gap-1.5 hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
              >
                <Mail size={13} /> {primaryEmail}
              </a>
            )}
          </div>

          {settings?.site_motto && (
            <div className="hidden md:flex items-center gap-1.5 font-medium text-stone-800 dark:text-gray-300">
              {settings.site_motto}
              <ArrowUpRight
                size={13}
                className="text-[#b87328] dark:text-[#ce893b]"
              />
            </div>
          )}

          {/* Tracking Orders + Working Language & Currency Dropdowns */}
          <TopBarControls />
        </div>
      </div>

      {/* মেইন নেভবার */}
      <div
        className={`relative z-20 w-full overflow-x-clip transition-all duration-300 ${
          isScrolled
            ? "bg-gradient-to-b from-[#faf8f5]/95 via-[#f7f2ea]/95 to-[#f2eadf]/95 dark:from-black/45 dark:via-black/40 dark:to-black/35 backdrop-blur-md shadow-md"
            : "bg-gradient-to-b from-[#faf8f5]/90 via-[#f6f0e6]/80 to-transparent dark:from-transparent dark:via-transparent dark:to-transparent backdrop-blur-[2px] dark:backdrop-blur-none py-0"
        }`}
      >
        {/* ফুটারের মতো লাইট মোড গোল্ডেন অ্যাম্বিয়েন্ট গ্লো */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[620px] h-32 rounded-full bg-[#ce893b]/15 blur-[80px] dark:hidden"
        />

        <div className="max-w-[1400px] mx-auto px-4 md:px-8 flex justify-between items-center relative z-10">
          {(lightLogo || darkLogo || brandName) && (
            <Link href="/" className="flex items-center z-20 relative group">
              {lightLogo || darkLogo ? (
                <div className="relative w-[200px] h-[60px] md:w-[240px] md:h-[100px] flex justify-start items-center transition-transform duration-300 group-hover:scale-105">
                  {lightLogo && (
                    <Image
                      src={lightLogo}
                      alt={brandName || "Logo"}
                      fill
                      priority
                      onError={() => setBlackLogoError(true)}
                      className={
                        darkLogo
                          ? "object-contain object-left origin-left dark:hidden"
                          : "object-contain object-left origin-left"
                      }
                    />
                  )}
                  {darkLogo && (
                    <Image
                      src={darkLogo}
                      alt={brandName || "Logo"}
                      fill
                      priority
                      onError={() => setWhiteLogoError(true)}
                      className={
                        lightLogo
                          ? "object-contain object-left origin-left hidden dark:block"
                          : "object-contain object-left origin-left"
                      }
                    />
                  )}
                </div>
              ) : (
                <span className="py-5 text-xl font-bold tracking-wide text-stone-900 dark:text-white">
                  {brandName}
                </span>
              )}
            </Link>
          )}

          {/* ডেস্কটপ মেনু */}
          <nav className="hidden lg:flex items-center gap-9 text-[14px] font-medium tracking-wide text-stone-800 dark:text-gray-300">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group relative py-2 text-stone-800 hover:text-black dark:text-gray-300 dark:hover:text-white transition-colors duration-300"
              >
                <span className="relative z-10 inline-block transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
                  {item.label}
                </span>
                <span className="pointer-events-none absolute left-1/2 bottom-0 h-[2px] w-0 -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-[#ce893b] to-transparent transition-all duration-300 ease-out group-hover:w-full" />
                <span className="pointer-events-none absolute inset-x-0 -bottom-1 h-3 rounded-full bg-[#ce893b]/0 blur-md transition-all duration-300 group-hover:bg-[#ce893b]/25" />
              </Link>
            ))}
          </nav>

          {/* ডান দিকের আইকন এবং বাটন */}
          <div className="flex items-center gap-1 sm:gap-3 z-20 text-stone-900 dark:text-white">
            <ThemeToggle />

            <button
              type="button"
              aria-label="Search"
              className="w-10 h-10 rounded-full hover:bg-stone-200/80 dark:hover:bg-white/10 flex items-center justify-center transition-colors text-stone-900 dark:text-white cursor-pointer"
            >
              <Search size={19} strokeWidth={1.5} />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="w-10 h-10 rounded-full hover:bg-stone-200/80 dark:hover:bg-white/10 items-center justify-center transition-colors relative text-stone-900 dark:text-white hidden sm:flex"
            >
              <Heart size={19} strokeWidth={1.5} />
              {isMounted && totalWishlistItems > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-[#ce893b] text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalWishlistItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open Cart"
              className="w-10 h-10 rounded-full hover:bg-stone-200/80 dark:hover:bg-white/10 flex items-center justify-center transition-colors relative text-stone-900 dark:text-white cursor-pointer"
            >
              <ShoppingBag size={19} strokeWidth={1.5} />
              {isMounted && totalCartItems > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-[#ce893b] text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* ইউজার ড্রপডাউন */}
            <div className="relative hidden md:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className={`flex items-center justify-center transition-colors relative cursor-pointer ${
                  isAuthenticated
                    ? "px-4 py-2 rounded-full gap-2 bg-white/90 hover:bg-white text-stone-900 border border-stone-200 shadow-2xs dark:bg-white/5 dark:hover:bg-white/10 dark:text-white dark:border-white/10 dark:shadow-none"
                    : "w-10 h-10 rounded-full " +
                      (isUserDropdownOpen
                        ? "bg-[#ce893b] text-black"
                        : "text-stone-900 hover:bg-stone-200/80 dark:text-white dark:hover:bg-white/10")
                }`}
              >
                <User size={19} strokeWidth={1.5} />
                {isAuthenticated && (
                  <span className="text-sm font-bold max-w-[80px] truncate">
                    {user?.name.split(" ")[0]}
                  </span>
                )}
              </button>

              {/* ড্রপডাউন মেনু */}
              <div
                className={`absolute right-0 mt-3 w-56 bg-gradient-to-b from-[#faf8f5] to-white dark:from-[#121212] dark:to-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 transform origin-top-right ${
                  isUserDropdownOpen
                    ? "scale-100 opacity-100 visible"
                    : "scale-95 opacity-0 invisible"
                }`}
              >
                {isAuthenticated ? (
                  <>
                    <div className="p-4 border-b border-stone-200 dark:border-white/10 bg-[#f5efe6]/70 dark:bg-white/5">
                      <p className="text-stone-900 dark:text-white font-bold text-sm truncate">
                        {user?.name}
                      </p>
                      <p className="text-stone-500 text-xs mt-0.5 truncate">
                        {user?.email}
                      </p>
                    </div>
                    <div className="p-2">
                      <Link
                        href="/dashboard"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-700 hover:text-black hover:bg-[#f5efe6] dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/5 transition-colors"
                      >
                        <LayoutDashboard
                          size={16}
                          className="text-[#b87328] dark:text-[#ce893b]"
                        />{" "}
                        Dashboard
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-700 hover:text-black hover:bg-[#f5efe6] dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/5 transition-colors"
                      >
                        <UserCircle
                          size={16}
                          className="text-[#b87328] dark:text-[#ce893b]"
                        />{" "}
                        My Profile
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-700 hover:text-black hover:bg-[#f5efe6] dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/5 transition-colors"
                      >
                        <Package
                          size={16}
                          className="text-[#b87328] dark:text-[#ce893b]"
                        />{" "}
                        My Orders
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-700 hover:text-black hover:bg-[#f5efe6] dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/5 transition-colors"
                      >
                        <Settings
                          size={16}
                          className="text-[#b87328] dark:text-[#ce893b]"
                        />{" "}
                        Settings
                      </Link>
                    </div>
                    <div className="p-2 border-t border-stone-200 dark:border-white/10">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10 transition-colors text-left cursor-pointer"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-4">
                    <p className="text-stone-900 dark:text-white font-bold text-sm mb-1">
                      Welcome{brandName ? ` to ${brandName}` : ""}
                    </p>
                    <p className="text-stone-500 text-xs mb-4">
                      Login to access your account.
                    </p>
                    <Link
                      href="/login"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="w-full flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold text-xs uppercase tracking-wider py-2.5 rounded-lg hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors mb-2"
                    >
                      <LogIn size={16} /> Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="w-full flex items-center justify-center gap-2 border border-stone-300 dark:border-white/20 text-stone-900 dark:text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded-lg hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* ডেস্কটপ রেজিস্টার বাটন (শুধু লগইন না থাকলে দেখাবে) */}
            {!isAuthenticated && (
              <Link
                href="/register"
                className="hidden md:flex items-center gap-2 bg-[#ce893b] hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-black text-black px-6 py-2.5 text-[13px] font-bold uppercase tracking-wider transition-all duration-300 ml-2"
              >
                Register <ArrowUpRight size={16} />
              </Link>
            )}

            {/* মোবাইল মেনু বাটন */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden w-10 h-10 rounded-full hover:bg-stone-200/80 dark:hover:bg-white/10 flex items-center justify-center transition-colors text-stone-900 dark:text-white cursor-pointer"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* মোবাইল মেনু */}
      <div
        className={`lg:hidden bg-gradient-to-b from-[#faf8f5] to-[#f4ede2] dark:from-[#0a0a0a] dark:to-[#0a0a0a] border-b border-stone-200 dark:border-white/10 transition-all duration-300 overflow-hidden ${
          isMobileMenuOpen
            ? "max-h-[600px] py-6 opacity-100"
            : "max-h-0 py-0 opacity-0"
        }`}
      >
        <nav className="flex flex-col items-center gap-6 text-lg font-medium text-stone-800 dark:text-gray-300">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/wishlist"
            onClick={() => setIsMobileMenuOpen(false)}
            className="hover:text-[#b87328] dark:hover:text-[#ce893b] flex items-center gap-2 transition-colors"
          >
            Wishlist{" "}
            {isMounted && totalWishlistItems > 0 && (
              <span className="bg-[#ce893b] text-black text-xs font-bold px-2 py-0.5 rounded-full">
                {totalWishlistItems}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                href="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
              >
                Profile ({user?.name.split(" ")[0]})
              </Link>
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="text-red-600 dark:text-red-400 font-bold cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-bold text-[#b87328] dark:text-[#ce893b] transition-colors"
            >
              Login
            </Link>
          )}

          <Link
            href="/register"
            className="mt-4 px-8 py-3 bg-[#ce893b] text-black font-bold uppercase text-sm w-3/4 text-center"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Register
          </Link>
        </nav>
      </div>
    </header>
  );
}