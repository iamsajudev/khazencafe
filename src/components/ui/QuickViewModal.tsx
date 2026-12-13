"use client";

import { useEffect, useState } from "react";
import { X, Star, ShoppingBag, Heart, Minus, Plus } from "lucide-react";
import { useQuickViewStore } from "@/store/useQuickViewStore";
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
            setQuantity(1); // মডাল খুললে কোয়ান্টিটি ১ এ রিসেট হবে
        } else {
            document.body.style.overflow = "unset";
        }
    }, [isQuickViewOpen]);

    // activeProduct না থাকলে কিছুই রেন্ডার হবে না, তবে ট্রানজিশন শেষ হওয়ার জন্য অপেক্ষা করবে
    if (!activeProduct) return null;

    const isInWishlist = wishlistItems.some((item) => item.id === activeProduct.id);

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({
                id: activeProduct.id,
                name: activeProduct.name,
                price: activeProduct.priceNum,
                image: activeProduct.image,
            });
        }
        closeQuickView();
        // কার্ট ড্রয়ার একটু দেরিতে ওপেন হবে যাতে মডাল বন্ধ হওয়ার অ্যানিমেশন দেখা যায়
        setTimeout(() => openCart(), 300);
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">

            {/* ওভারলে (ব্যাকগ্রাউন্ড) */}
            <div
                className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-500 ease-out ${isQuickViewOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                onClick={closeQuickView}
            />

            {/* মডাল কন্টেইনার */}
            <div
                className={`relative w-full max-w-4xl bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isQuickViewOpen
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8 pointer-events-none"
                    }`}
            >
                {/* ক্লোজ বাটন */}
                <button
                    onClick={closeQuickView}
                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-[#ce893b] hover:text-black transition-colors z-30"
                >
                    <X size={20} />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-2 max-h-[85vh] overflow-y-auto md:overflow-hidden">
                    {/* বাম দিক: ইমেজ */}
                    <div className="relative h-[300px] md:h-full min-h-[400px] overflow-hidden bg-[#121212]">
                        <img
                            src={activeProduct.image}
                            alt={activeProduct.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            {activeProduct.tag}
                        </div>
                    </div>

                    {/* ডান দিক: কন্টেন্ট */}
                    <div className="p-6 md:p-10 flex flex-col">
                        <div className="flex items-center gap-1 mb-3">
                            <Star size={16} className="text-[#ce893b] fill-[#ce893b]" />
                            <span className="text-white text-sm font-bold">{activeProduct.rating}</span>
                            <span className="text-stone-500 text-sm ml-1">(120+ reviews)</span>
                        </div>

                        <h2 className="text-3xl font-black text-white mb-3">{activeProduct.name}</h2>
                        <p className="text-stone-400 text-sm leading-relaxed mb-6">{activeProduct.description}</p>

                        <div className="text-3xl font-black text-[#ce893b] mb-8">
                            {activeProduct.price}
                        </div>

                        <div className="mt-auto">
                            {/* কোয়ান্টিটি সিলেক্টর এবং অ্যাকশন বাটন */}
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex items-center gap-4 bg-white/5 rounded-xl px-4 py-3 border border-white/10">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="text-stone-400 hover:text-white transition-colors"
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span className="text-white font-bold w-6 text-center">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="text-stone-400 hover:text-white transition-colors"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>

                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm py-3.5 rounded-xl hover:bg-white transition-colors"
                                >
                                    <ShoppingBag size={18} /> Add to Cart
                                </button>
                            </div>

                            {/* উইশলিস্ট বাটন */}
                            <button
                                onClick={() => {
                                    if (isInWishlist) {
                                        removeFromWishlist(activeProduct.id);
                                    } else {
                                        addToWishlist({
                                            id: activeProduct.id,
                                            name: activeProduct.name,
                                            category: activeProduct.tag,
                                            price: activeProduct.price,
                                            image: activeProduct.image,
                                            inStock: true,
                                        });
                                    }
                                }}
                                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider border transition-colors ${isInWishlist
                                        ? "border-[#ce893b] text-[#ce893b] bg-[#ce893b]/10"
                                        : "border-white/20 text-white hover:border-[#ce893b] hover:text-[#ce893b]"
                                    }`}
                            >
                                <Heart size={18} fill={isInWishlist ? "currentColor" : "none"} />
                                {isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}