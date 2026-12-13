"use client";

import Link from "next/link";
import { Trash2, ShoppingBag, Heart } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCartStore } from "@/store/useCartStore";

function toProductHref(item: { id: number; slug?: string; name: string }): string {
    const rawSlug =
        item.slug ||
        item.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    return `/product/${encodeURIComponent(rawSlug || String(item.id))}`;
}

function parsePriceNumber(price: string | number): number {
    if (typeof price === "number") return Number.isFinite(price) ? price : 0;
    const cleaned = parseFloat(String(price).replace(/[^0-9.]/g, ""));
    return Number.isNaN(cleaned) ? 0 : cleaned;
}

export default function WishlistPage() {
    const { wishlistItems, removeFromWishlist } = useWishlistStore();
    const { addToCart, openCart } = useCartStore();

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-24">
            <PageHeader
                title="My Wishlist"
                subtitle="Your saved favorite items. Keep track of the things you love."
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Wishlist" },
                ]}
            />

            <div className="max-w-[1200px] mx-auto px-4 md:px-8 mt-12">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        Saved Items{" "}
                        <span className="text-[#ce893b]">({wishlistItems.length})</span>
                    </h2>
                </div>

                {wishlistItems.length === 0 ? (
                    <div className="text-center py-24 bg-[#121212] rounded-3xl border border-white/5">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Heart size={32} className="text-stone-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">
                            Your wishlist is empty
                        </h2>
                        <p className="text-stone-400 mb-8 max-w-sm mx-auto">
                            Looks like you haven&apos;t added anything to your wishlist yet.
                            Explore our menu and find something you love!
                        </p>
                        <Link
                            href="/menu"
                            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm rounded-xl hover:bg-white transition-colors"
                        >
                            Explore Menu
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wishlistItems.map((item) => {
                            const href = toProductHref(item as any);
                            const numericPrice = parsePriceNumber((item as any).priceNum ?? item.price);

                            return (
                                <div
                                    key={item.id}
                                    className="group relative bg-[#121212] border border-white/5 rounded-2xl overflow-hidden hover:border-[#ce893b]/40 transition-colors duration-300 flex flex-col"
                                >
                                    <div className="relative h-64 overflow-hidden">
                                        <Link href={href} className="block w-full h-full">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                removeFromWishlist(item.id);
                                            }}
                                            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-red-500 hover:border-red-500 transition-all z-20 cursor-pointer"
                                            aria-label="Remove from wishlist"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>

                                    <div className="p-6 flex flex-col flex-grow">
                                        <Link href={href} className="block mb-4">
                                            <p className="text-[#ce893b] text-xs font-bold tracking-widest uppercase mb-2">
                                                {item.category}
                                            </p>
                                            <h3 className="text-xl font-bold text-white group-hover:text-[#ce893b] transition-colors">
                                                {item.name}
                                            </h3>
                                        </Link>

                                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                                            <span className="text-2xl font-black text-white">
                                                {item.price}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={!item.inStock}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    if (!item.inStock) return;
                                                    addToCart({
                                                        id: item.id,
                                                        name: item.name,
                                                        price: numericPrice,
                                                        image: item.image,
                                                    });
                                                    openCart();
                                                }}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${item.inStock
                                                        ? "bg-[#ce893b] text-black hover:bg-white cursor-pointer"
                                                        : "bg-white/5 text-stone-500 cursor-not-allowed"
                                                    }`}
                                            >
                                                <ShoppingBag size={16} />
                                                {item.inStock ? "Add to Cart" : "Out of Stock"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}