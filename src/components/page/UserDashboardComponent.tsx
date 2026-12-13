"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    User,
    Package,
    Heart,
    MapPin,
    ArrowRight,
    ShoppingBag,
    Clock,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrderStore } from "@/store/useOrderStore";
import { useWishlistStore } from "@/store/useWishlistStore";

export default function UserDashboardComponent() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const { orders } = useOrderStore();
    const { wishlistItems } = useWishlistStore();

    // ইউজার লগইন না থাকলে লগইন পেজে পাঠান
    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, router]);

    if (!isAuthenticated) return null;

    // সাম্প্রতিক ৩টি অর্ডার নিন
    const recentOrders = orders.slice(0, 3);
    const totalSpent = orders.reduce(
        (acc, order) => acc + (Number(order.total) || 0),
        0
    );
    const firstName = user?.name?.trim()?.split(/\s+/)[0] || "Guest";

    return (
        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-3xl p-6 md:p-8 text-stone-900 dark:text-white shadow-xs dark:shadow-none transition-colors duration-300">
            {/* হেডার */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-stone-900 dark:text-white mb-2">
                        Welcome back,{" "}
                        <span className="text-[#b87328] dark:text-[#ce893b]">
                            {firstName}
                        </span>
                        !
                    </h1>
                    <p className="text-stone-600 dark:text-stone-400 text-sm">
                        Here is a quick overview of your account activity.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/profile"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                    >
                        <User size={14} /> Profile
                    </Link>
                    <Link
                        href="/addresses"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                    >
                        <MapPin size={14} /> Addresses
                    </Link>
                </div>
            </div>

            {/* স্ট্যাটস কার্ড */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-[#faf8f5] dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/5 rounded-2xl p-6 transition-colors duration-300">
                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/15 dark:bg-[#ce893b]/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] mb-4">
                        <Package size={20} />
                    </div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-1">
                        Total Orders
                    </p>
                    <p className="text-2xl font-black text-stone-900 dark:text-white">
                        {orders.length}
                    </p>
                </div>

                <div className="bg-[#faf8f5] dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/5 rounded-2xl p-6 transition-colors duration-300">
                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/15 dark:bg-[#ce893b]/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] mb-4">
                        <ShoppingBag size={20} />
                    </div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-1">
                        Total Spent
                    </p>
                    <p className="text-2xl font-black text-stone-900 dark:text-white">
                        ${totalSpent.toFixed(2)}
                    </p>
                </div>

                <div className="bg-[#faf8f5] dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/5 rounded-2xl p-6 transition-colors duration-300">
                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/15 dark:bg-[#ce893b]/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b] mb-4">
                        <Heart size={20} />
                    </div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-1">
                        Wishlist Items
                    </p>
                    <p className="text-2xl font-black text-stone-900 dark:text-white">
                        {wishlistItems.length}
                    </p>
                </div>
            </div>

            {/* সাম্প্রতিক অর্ডার */}
            <div className="bg-[#faf8f5] dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/5 rounded-2xl p-6 transition-colors duration-300">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                        Recent Orders
                    </h2>
                    <Link
                        href="/orders"
                        className="text-xs font-bold text-[#b87328] dark:text-[#ce893b] hover:underline flex items-center gap-1"
                    >
                        View All <ArrowRight size={14} />
                    </Link>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-stone-600 dark:text-stone-500 mb-4">
                            You haven&apos;t placed any orders yet.
                        </p>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 bg-[#ce893b] text-black font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-lg hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                        >
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {recentOrders.map((order) => (
                            <div
                                key={order.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white dark:bg-[#121212]/60 border border-stone-200 dark:border-white/5 rounded-xl hover:border-[#ce893b]/50 transition-colors"
                            >
                                <div>
                                    <p className="text-stone-900 dark:text-white font-bold text-sm">
                                        {order.id}
                                    </p>
                                    <p className="text-stone-500 text-xs mt-1 flex items-center gap-1">
                                        <Clock size={12} /> {order.date}
                                    </p>
                                </div>
                                <div className="flex items-center gap-4 mt-2 sm:mt-0">
                                    <span
                                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                                            order.status === "Delivered"
                                                ? "bg-green-500/15 text-green-700 dark:text-green-400"
                                                : order.status === "Shipped"
                                                  ? "bg-blue-500/15 text-blue-700 dark:text-blue-400"
                                                  : "bg-amber-500/15 text-amber-700 dark:text-yellow-400"
                                        }`}
                                    >
                                        {order.status}
                                    </span>
                                    <span className="text-stone-900 dark:text-white font-black text-sm">
                                        ${Number(order.total || 0).toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}