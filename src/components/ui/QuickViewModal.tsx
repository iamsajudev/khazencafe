"use client";

import { useEffect, useState } from "react";
import { X, Star, ShoppingBag, Heart, Minus, Plus } from "lucide-react";
import { useQuickViewStore } from "@/store/useQuickViewStore";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export default function QuickViewModal() {
    const { isQuickViewOpen, activeProduct, closeQuickView } = useQuickViewStore();
    const { addToCart, openCart } = useCartStore();
    const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();
    const [quantity, setQuantity] = useState(1);

    // মডাল খোলা থাকলে ব্যাকগ্রাউন্ড স্ক্রল বন্ধ রাখার জন্য
    useEffect(() => {
        if (isQuickViewOpen) {
            document.body.style.overflow = "hidden";
            queueMicrotask(() => setQuantity(1));
        } else {
            document.body.style.overflow = "unset";
        }

        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isQuickViewOpen]);

    if (!activeProduct) return null;

    const isInWishlist = wishlistItems.some((item) => item.id === activeProduct.id);

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({
                id: activeProduct.id,
                variantId: activeProduct.variantId,
                name: activeProduct.name,
                price: activeProduct.priceNum,
                image: activeProduct.image,
            });
        }
        closeQuickView();
        setTimeout(() => openCart(), 300);
    };

    return (
        <div
            data-no-loader
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
        >
            {/* ওভারলে (ব্যাকগ্রাউন্ড) */}
            <div
                aria-hidden="true"
                className={`absolute inset-0 bg-stone-950/60 dark:bg-black/80 backdrop-blur-sm transition-opacity duration-500 ease-out ${
                    isQuickViewOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
                onClick={closeQuickView}
            />

            {/* মডাল কন্টেইনার */}
            <div
                role="dialog"
                aria-modal="true"
                aria-label={activeProduct.name}
                className={`relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] text-stone-900 dark:text-white border border-stone-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isQuickViewOpen
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8 pointer-events-none"
                }`}
            >
                {/* ক্লোজ বাটন */}
                <button
                    type="button"
                    data-no-loader
                    onClick={closeQuickView}
                    aria-label="Close quick view"
                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 dark:bg-black/50 backdrop-blur-md border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-900 dark:text-white hover:bg-[#ce893b] hover:text-black hover:border-[#ce893b] transition-colors z-30 cursor-pointer shadow-sm dark:shadow-none"
                >
                    <X size={20} />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-2 max-h-[85vh] overflow-y-auto md:overflow-hidden">
                    {/* বাম দিক: ইমেজ */}
                    <div className="relative h-[300px] md:h-full min-h-[400px] overflow-hidden bg-[#faf8f5] dark:bg-[#121212]">
                        <OptimizedImage
                            fill
                            src={activeProduct.image}
                            alt={activeProduct.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                            {activeProduct.tag}
                        </div>
                    </div>

                    {/* ডান দিক: কন্টেন্ট */}
                    <div className="p-6 md:p-10 flex flex-col bg-white dark:bg-[#0a0a0a]">
                        <div className="flex items-center gap-1 mb-3">
                            <Star size={16} className="text-[#ce893b] fill-[#ce893b]" />
                            <span className="text-stone-900 dark:text-white text-sm font-bold">
                                {activeProduct.rating}
                            </span>
                            <span className="text-stone-500 text-sm ml-1">(120+ reviews)</span>
                        </div>

                        <h2 className="text-3xl font-black text-stone-900 dark:text-white mb-3">
                            {activeProduct.name}
                        </h2>
                        <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed mb-6">
                            {activeProduct.description}
                        </p>

                        <div className="text-3xl font-black text-[#b87328] dark:text-[#ce893b] mb-8">
                            {activeProduct.price}
                        </div>

                        <div className="mt-auto">
                            {/* কোয়ান্টিটি সিলেক্টর এবং অ্যাকশন বাটন */}
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex items-center gap-4 bg-[#faf8f5] dark:bg-white/5 rounded-xl px-4 py-3 border border-stone-200 dark:border-white/10">
                                    <button
                                        type="button"
                                        data-no-loader
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        aria-label="Decrease quantity"
                                        className="text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-white transition-colors cursor-pointer"
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span className="text-stone-900 dark:text-white font-bold w-6 text-center tabular-nums">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        data-no-loader
                                        onClick={() => setQuantity(quantity + 1)}
                                        aria-label="Increase quantity"
                                        className="text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-white transition-colors cursor-pointer"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    data-no-loader
                                    onClick={handleAddToCart}
                                    className="flex-1 flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm py-3.5 rounded-xl hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                                >
                                    <ShoppingBag size={18} /> Add to Cart
                                </button>
                            </div>

                            {/* উইশলিস্ট বাটন */}
                            <button
                                type="button"
                                data-no-loader
                                onClick={() => {
                                    if (isInWishlist) {
                                        removeFromWishlist(activeProduct.id);
                                    } else {
                                        addToWishlist({
                                            id: activeProduct.id,
                                            variantId: activeProduct.variantId,
                                            name: activeProduct.name,
                                            category: activeProduct.tag,
                                            price: activeProduct.price,
                                            image: activeProduct.image,
                                            inStock: true,
                                        });
                                    }
                                }}
                                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                                    isInWishlist
                                        ? "border-[#ce893b] text-[#b87328] dark:text-[#ce893b] bg-[#ce893b]/15 dark:bg-[#ce893b]/10"
                                        : "border-stone-300 dark:border-white/20 text-stone-900 dark:text-white hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b]"
                                }`}
                            >
                                <Heart
                                    size={18}
                                    fill={isInWishlist ? "currentColor" : "none"}
                                />
                                {isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}