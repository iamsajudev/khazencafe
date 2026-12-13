"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Phone, Mail, ArrowUpRight, Truck, Search, Heart, ShoppingBag, ChevronDown, Menu, X, User, LogOut, Package, Settings, UserCircle, LogIn, LayoutDashboard } from "lucide-react";
import ThemeToggle from "./ui/ThemeToggle";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useAuthStore } from "@/store/useAuthStore"; // Auth Store ইমপোর্ট
import Image from "next/image";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const { openCart, cartItems } = useCartStore();
  const { wishlistItems } = useWishlistStore();
  const { user, isAuthenticated, logout } = useAuthStore(); // Auth স্টেট

  const totalCartItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalWishlistItems = wishlistItems.length;

  useEffect(() => {
    setIsMounted(true);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    // ড্রপডাউনের বাইরে ক্লিক করলে বন্ধ করার জন্য
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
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

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
  };

  return (
    <header className="fixed -top-0.5 left-0 w-full z-50 transition-all duration-300">
      {/* টপ বার */}
      <div className={`bg-[#0a0a0a] border-b border-white/10 text-[12px] transition-all duration-300 overflow-hidden ${isScrolled ? "h-0 opacity-0 py-0 border-transparent" : "h-[36px] opacity-100"
        }`}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-full flex justify-between items-center text-gray-300">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 hover:text-[#ce893b] transition-colors cursor-pointer">
              <Phone size={13} /> (208) 555-0112
            </span>
            <span className="hidden sm:flex items-center gap-1.5 hover:text-[#ce893b] transition-colors cursor-pointer">
              <Mail size={13} /> hello@khazencafe.com
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 font-medium text-gray-300">
            Free delivery & 40% Discount for next 3 orders! Place your 1st order in.
            <ArrowUpRight size={13} className="text-[#ce893b]" />
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden lg:flex items-center gap-1.5 hover:text-[#ce893b] transition-colors cursor-pointer">
              <Truck size={13} /> Tracking Orders
            </span>
            <div className="flex items-center gap-3 border-l border-white/20 pl-4">
              <span className="flex items-center gap-1 cursor-pointer hover:text-[#ce893b] transition-colors">
                🇬🇧 EN <ChevronDown size={12} />
              </span>
              <span className="flex items-center gap-1 cursor-pointer hover:text-[#ce893b] transition-colors">
                USD <ChevronDown size={12} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* মেইন নেভবার */}
      <div className={`w-full transition-all duration-300 ${isScrolled ? "bg-[#0a0a0a] shadow-md " : "bg-transparent py-0"
        }`}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 flex justify-between items-center">

          <Link href="/" className="flex items-center z-50 relative group">
            <div className="relative w-[200px] h-[60px] md:w-[240px] md:h-[100px] flex justify-start items-center transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/KhazenCaffeLogo.png"
                alt="Khazen Cafe Logo"
                fill
                priority
                className="object-contain object-left origin-left"
              />
            </div>
          </Link>

          {/* ডেস্কটপ মেনু */}
          <nav className="hidden lg:flex items-center gap-9 text-[14px] font-medium tracking-wide text-gray-300">
            <Link href="/" className="hover:text-[#ce893b] transition-colors flex items-center gap-1 group">Home</Link>
            <Link href="/menu" className="hover:text-[#ce893b] transition-colors">Menu</Link>
            <Link href="/about" className="hover:text-[#ce893b] transition-colors">About</Link>
            <Link href="/shop" className="hover:text-[#ce893b] transition-colors flex items-center gap-1 group">Shop</Link>
            <Link href="/blog" className="hover:text-[#ce893b] transition-colors">Blog</Link>
            <Link href="/contact" className="hover:text-[#ce893b] transition-colors">Contact</Link>
          </nav>

          {/* ডান দিকের আইকন এবং বাটন */}
          <div className="flex items-center gap-1 sm:gap-3 z-50">
            <ThemeToggle />

            <button className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-white">
              <Search size={19} strokeWidth={1.5} />
            </button>

            <Link href="/wishlist" className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors relative text-white hidden sm:flex">
              <Heart size={19} strokeWidth={1.5} />
              {isMounted && totalWishlistItems > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-[#ce893b] text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalWishlistItems}
                </span>
              )}
            </Link>

            <button
              onClick={openCart}
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors relative text-white"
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
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className={`flex items-center justify-center transition-colors relative ${isAuthenticated
                  ? "px-4 py-2 rounded-full gap-2 bg-white/5 hover:bg-white/10 text-white"
                  : "w-10 h-10 rounded-full " + (isUserDropdownOpen ? "bg-[#ce893b] text-black" : "text-white hover:bg-white/10")
                  }`}
              >
                <User size={19} strokeWidth={1.5} />
                {isAuthenticated && (
                  <span className="text-sm font-bold max-w-[80px] truncate">
                    {user?.name.split(' ')[0]}
                  </span>
                )}
              </button>

              {/* ড্রপডাউন মেনু */}
              <div
                className={`absolute right-0 mt-3 w-56 bg-[#121212] border border-white/10 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 transform origin-top-right ${isUserDropdownOpen ? "scale-100 opacity-100 visible" : "scale-95 opacity-0 invisible"
                  }`}
              >
                {isAuthenticated ? (
                  // লগইন করা থাকলে
                  <>
                    <div className="p-4 border-b border-white/10 bg-white/5">
                      <p className="text-white font-bold text-sm truncate">{user?.name}</p>
                      <p className="text-stone-500 text-xs mt-0.5 truncate">{user?.email}</p>
                    </div>
                    <div className="p-2">
                      <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-300 hover:text-white hover:bg-white/5 transition-colors">
                        <LayoutDashboard size={16} className="text-[#ce893b]" /> Dashboard
                      </Link>
                      <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-300 hover:text-white hover:bg-white/5 transition-colors">
                        <UserCircle size={16} className="text-[#ce893b]" /> My Profile
                      </Link>
                      <Link href="/orders" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-300 hover:text-white hover:bg-white/5 transition-colors">
                        <Package size={16} className="text-[#ce893b]" /> My Orders
                      </Link>
                      <Link href="/settings" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-stone-300 hover:text-white hover:bg-white/5 transition-colors">
                        <Settings size={16} className="text-[#ce893b]" /> Settings
                      </Link>
                    </div>
                    <div className="p-2 border-t border-white/10">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </>
                ) : (
                  // লগইন না করা থাকলে
                  <div className="p-4">
                    <p className="text-white font-bold text-sm mb-1">Welcome to Khazen Cafe</p>
                    <p className="text-stone-500 text-xs mb-4">Login to access your account.</p>
                    <Link
                      href="/login"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="w-full flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold text-xs uppercase tracking-wider py-2.5 rounded-lg hover:bg-white transition-colors mb-2"
                    >
                      <LogIn size={16} /> Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="w-full flex items-center justify-center gap-2 border border-white/20 text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded-lg hover:border-[#ce893b] hover:text-[#ce893b] transition-colors"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* ডেস্কটপ রেজিস্টার বাটন (শুধু লগইন না থাকলে দেখাবে) */}
            {!isAuthenticated && (
              <Link href="/register" className="hidden md:flex items-center gap-2 bg-[#ce893b] hover:bg-white text-black px-6 py-2.5 text-[13px] font-bold uppercase tracking-wider transition-all duration-300 ml-2">
                Register <ArrowUpRight size={16} />
              </Link>
            )}

            {/* মোবাইল মেনু বাটন */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-white"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* মোবাইল মেনু */}
      <div className={`lg:hidden bg-[#0a0a0a] border-b border-white/10 transition-all duration-300 overflow-hidden ${isMobileMenuOpen ? "max-h-[600px] py-6 opacity-100" : "max-h-0 py-0 opacity-0"
        }`}>
        <nav className="flex flex-col items-center gap-6 text-lg font-medium text-gray-300">
          <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b]">Home</Link>
          <Link href="/menu" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b]">Menu</Link>
          <Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b]">About</Link>
          <Link href="/shop" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b]">Shop</Link>
          <Link href="/blog" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b]">Blog</Link>
          <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b]">Contact</Link>

          <Link href="/wishlist" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b] flex items-center gap-2">
            Wishlist {isMounted && totalWishlistItems > 0 && <span className="bg-[#ce893b] text-black text-xs font-bold px-2 py-0.5 rounded-full">{totalWishlistItems}</span>}
          </Link>

          {/* মোবাইলে ইউজার লিংক */}
          {isAuthenticated ? (
            <>
              <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b]">Profile ({user?.name.split(' ')[0]})</Link>
              <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="text-red-400 font-bold">Logout</button>
            </>
          ) : (
            <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ce893b] font-bold text-[#ce893b]">Login</Link>
          )}

          <Link href="/register" className="mt-4 px-8 py-3 bg-[#ce893b] text-black font-bold uppercase text-sm w-3/4 text-center" onClick={() => setIsMobileMenuOpen(false)}>
            Register
          </Link>
        </nav>
      </div>
    </header>
  );
}