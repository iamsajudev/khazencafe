"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Phone, Mail, ArrowUpRight, Truck, Search, Heart, ShoppingBag, ChevronDown, Menu, X } from "lucide-react";
import ThemeToggle from "./ui/ThemeToggle";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false); // হাইড্রেশন ফিক্সের জন্য নতুন স্টেট

  // স্টোর থেকে ডাটা নিন
  const { openCart, cartItems } = useCartStore();
  const { wishlistItems } = useWishlistStore();

  // মোট আইটেমের সংখ্যা গণনা
  const totalCartItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalWishlistItems = wishlistItems.length;

  // স্ক্রল ডিটেক্ট এবং মাউন্ট ডিটেকশন
  useEffect(() => {
    setIsMounted(true); // ক্লায়েন্ট সাইডে লোড হলে true হবে

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full z-50 transition-all duration-300">
      {/* টপ বার */}
      <div className={`bg-[#0a0a0a] border-b border-white/10 text-[12px] transition-all duration-300 overflow-hidden ${isScrolled ? "h-0 opacity-0 py-0 border-transparent" : "h-[36px] opacity-100"
        }`}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-full flex justify-between items-center text-gray-300">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 hover:text-[#c8a951] transition-colors cursor-pointer">
              <Phone size={13} /> (208) 555-0112
            </span>
            <span className="hidden sm:flex items-center gap-1.5 hover:text-[#c8a951] transition-colors cursor-pointer">
              <Mail size={13} /> hello@khazencafe.com
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 font-medium text-gray-300">
            Free delivery & 40% Discount for next 3 orders! Place your 1st order in.
            <ArrowUpRight size={13} className="text-[#c8a951]" />
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden lg:flex items-center gap-1.5 hover:text-[#c8a951] transition-colors cursor-pointer">
              <Truck size={13} /> Tracking Orders
            </span>
            <div className="flex items-center gap-3 border-l border-white/20 pl-4">
              <span className="flex items-center gap-1 cursor-pointer hover:text-[#c8a951] transition-colors">
                🇬🇧 EN <ChevronDown size={12} />
              </span>
              <span className="flex items-center gap-1 cursor-pointer hover:text-[#c8a951] transition-colors">
                USD <ChevronDown size={12} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* মেইন নেভবার */}
      <div className={`w-full transition-all duration-300 ${isScrolled ? "bg-[#0a0a0a] shadow-md py-3" : "bg-transparent py-4"
        }`}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 flex justify-between items-center">

          {/* লোগো */}
          <Link href="/" className="flex items-center gap-2 group z-50">
            <div className="text-2xl font-black text-white flex items-center tracking-tight">
              <span className="text-[#c8a951] mr-1 group-hover:rotate-12 transition-transform duration-300">✧</span>
              Khazen Cafe<span className="text-[#c8a951]">.</span>
            </div>
          </Link>

          {/* ডেস্কটপ মেনু */}
          <nav className="hidden lg:flex items-center gap-9 text-[14px] font-medium tracking-wide text-gray-300">
            <Link href="/" className="hover:text-[#c8a951] transition-colors flex items-center gap-1 group">Home</Link>
            <Link href="/menu" className="hover:text-[#c8a951] transition-colors">Menu</Link>
            <Link href="/about" className="hover:text-[#c8a951] transition-colors">About</Link>
            <Link href="/shop" className="hover:text-[#c8a951] transition-colors flex items-center gap-1 group">Shop</Link>
            <Link href="/blog" className="hover:text-[#c8a951] transition-colors">Blog</Link>
            <Link href="/contact" className="hover:text-[#c8a951] transition-colors">Contact</Link>
          </nav>

          {/* ডান দিকের আইকন এবং বাটন */}
          <div className="flex items-center gap-1 sm:gap-3 z-50">
            <ThemeToggle />

            <button className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-white">
              <Search size={19} strokeWidth={1.5} />
            </button>

            {/* ডাইনামিক উইশলিস্ট আইকন (হাইড্রেশন ফিক্স সহ) */}
            <Link href="/wishlist" className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors relative text-white hidden sm:flex">
              <Heart size={19} strokeWidth={1.5} />
              {isMounted && totalWishlistItems > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-[#c8a951] text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalWishlistItems}
                </span>
              )}
            </Link>

            {/* ডাইনামিক কার্ট আইকন (হাইড্রেশন ফিক্স সহ) */}
            <button
              onClick={openCart}
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors relative text-white"
            >
              <ShoppingBag size={19} strokeWidth={1.5} />
              {isMounted && totalCartItems > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-[#c8a951] text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </button>

            <Link href="/register" className="hidden md:flex items-center gap-2 bg-[#c8a951] hover:bg-white text-black px-6 py-2.5 text-[13px] font-bold uppercase tracking-wider transition-all duration-300 ml-2">
              Register <ArrowUpRight size={16} />
            </Link>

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
          <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#c8a951]">Home</Link>
          <Link href="/menu" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#c8a951]">Menu</Link>
          <Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#c8a951]">About</Link>
          <Link href="/shop" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#c8a951]">Shop</Link>
          <Link href="/blog" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#c8a951]">Blog</Link>
          <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#c8a951]">Contact</Link>

          {/* মোবাইলে উইশলিস্ট লিংক */}
          <Link href="/wishlist" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#c8a951] flex items-center gap-2">
            Wishlist {isMounted && totalWishlistItems > 0 && <span className="bg-[#c8a951] text-black text-xs font-bold px-2 py-0.5 rounded-full">{totalWishlistItems}</span>}
          </Link>

          <Link href="/register" className="mt-4 px-8 py-3 bg-[#c8a951] text-black font-bold uppercase text-sm w-3/4 text-center" onClick={() => setIsMobileMenuOpen(false)}>
            Register
          </Link>
        </nav>
      </div>
    </header>
  );
}