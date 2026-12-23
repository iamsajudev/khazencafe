"use client";

import Link from "next/link";
import { Trash2, ShoppingBag, Heart } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useWishlistStore } from "@/store/useWishlistStore";
import OptimizedImage from "@/components/ui/OptimizedImage";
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
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white pb-24 transition-colors duration-300">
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
                    <h2 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                        Saved Items{" "}
                        <span className="text-[#b87328] dark:text-[#ce893b]">
                            ({wishlistItems.length})
                        </span>
                    </h2>
                </div>

                {wishlistItems.length === 0 ? (
                    <div className="text-center py-24 px-6 bg-white dark:bg-[#121212] rounded-3xl border border-stone-200 dark:border-white/5 shadow-xs dark:shadow-none transition-colors duration-300">
                        <div className="w-20 h-20 bg-[#faf8f5] dark:bg-white/5 border border-stone-200 dark:border-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Heart
                                size={32}
                                className="text-stone-400 dark:text-stone-500"
                            />
                        </div>
                        <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-3">
                            Your wishlist is empty
                        </h2>
                        <p className="text-stone-600 dark:text-stone-400 mb-8 max-w-sm mx-auto">
                            Looks like you haven&apos;t added anything to your
                            wishlist yet. Explore our menu and find something you
                            love!
                        </p>
                        <Link
                            href="/menu"
                            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm rounded-xl hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                        >
                            Explore Menu
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wishlistItems.map((item) => {
                            const href = toProductHref(item);
                            const numericPrice = parsePriceNumber(
                                item.priceNum ?? item.price
                            );

                            return (
                                <div
                                    key={item.id}
                                    className="group relative bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-2xl overflow-hidden hover:border-[#ce893b]/60 shadow-xs dark:shadow-none transition-colors duration-300 flex flex-col"
                                >
                                    <div className="relative h-64 overflow-hidden bg-stone-100 dark:bg-white/5">
                                        <Link
                                            href={href}
                                            className="block w-full h-full"
                                        >
                                            <OptimizedImage
                                                fill
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                src={item.image}
                                                alt={item.name}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                        </Link>
                                        <button
                                            type="button"
                                            data-no-loader
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                removeFromWishlist(item.id);
                                            }}
                                            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/85 dark:bg-black/50 backdrop-blur-md border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-800 dark:text-white hover:bg-red-500 hover:text-white hover:border-red-500 dark:hover:bg-red-500 dark:hover:border-red-500 transition-all z-20 cursor-pointer"
                                            aria-label="Remove from wishlist"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>

                                    <div className="p-6 flex flex-col flex-grow">
                                        <Link href={href} className="block mb-4">
                                            <p className="text-[#b87328] dark:text-[#ce893b] text-xs font-bold tracking-widest uppercase mb-2">
                                                {item.category}
                                            </p>
                                            <h3 className="text-xl font-bold text-stone-900 dark:text-white group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors">
                                                {item.name}
                                            </h3>
                                        </Link>

                                        <div className="flex items-center justify-between gap-3 mt-auto pt-4 border-t border-stone-200 dark:border-white/10">
                                            <span className="text-2xl font-black text-stone-900 dark:text-white">
                                                {item.price}
                                            </span>
                                            <button
                                                type="button"
                                                data-no-loader
                                                disabled={!item.inStock}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    if (!item.inStock) return;
                                                    addToCart({
                                                        id: item.id,
                                                        variantId: item.variantId,
                                                        name: item.name,
                                                        price: numericPrice,
                                                        image: item.image,
                                                    });
                                                    openCart();
                                                }}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${item.inStock
                                                        ? "bg-[#ce893b] text-black hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black cursor-pointer"
                                                        : "bg-stone-200 dark:bg-white/5 text-stone-500 cursor-not-allowed"
                                                    }`}
                                            >
                                                <ShoppingBag size={16} />
                                                {item.inStock
                                                    ? "Add to Cart"
                                                    : "Out of Stock"}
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