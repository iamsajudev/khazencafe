"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Package, Heart, MapPin, ArrowRight, ShoppingBag, Clock } from "lucide-react";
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
    const totalSpent = orders.reduce((acc, order) => acc + order.total, 0);

    return (
        <div className="bg-[#121212] border border-white/5 rounded-3xl p-6 md:p-8">
            {/* হেডার */}
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white mb-2">
                    Welcome back, <span className="text-[#ce893b]">{user?.name.split(' ')[0]}</span>!
                </h1>
                <p className="text-stone-400 text-sm">Here is a quick overview of your account activity.</p>
            </div>

            {/* স্ট্যাটস কার্ড */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/10 flex items-center justify-center text-[#ce893b] mb-4">
                        <Package size={20} />
                    </div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-1">Total Orders</p>
                    <p className="text-2xl font-black text-white">{orders.length}</p>
                </div>

                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/10 flex items-center justify-center text-[#ce893b] mb-4">
                        <ShoppingBag size={20} />
                    </div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-1">Total Spent</p>
                    <p className="text-2xl font-black text-white">${totalSpent.toFixed(2)}</p>
                </div>

                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/10 flex items-center justify-center text-[#ce893b] mb-4">
                        <Heart size={20} />
                    </div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-1">Wishlist Items</p>
                    <p className="text-2xl font-black text-white">{wishlistItems.length}</p>
                </div>
            </div>

            {/* সাম্প্রতিক অর্ডার */}
            <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-white">Recent Orders</h2>
                    <Link href="/orders" className="text-xs text-[#ce893b] hover:underline flex items-center gap-1">
                        View All <ArrowRight size={14} />
                    </Link>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-stone-500 mb-4">You haven&apos;t placed any orders yet.</p>
                        <Link href="/shop" className="inline-flex items-center gap-2 bg-[#ce893b] text-black font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-lg hover:bg-white transition-colors">
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {recentOrders.map((order) => (
                            <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-white/5 rounded-xl hover:border-[#ce893b]/30 transition-colors">
                                <div>
                                    <p className="text-white font-bold text-sm">{order.id}</p>
                                    <p className="text-stone-500 text-xs mt-1 flex items-center gap-1">
                                        <Clock size={12} /> {order.date}
                                    </p>
                                </div>
                                <div className="flex items-center gap-4 mt-2 sm:mt-0">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${order.status === 'Delivered' ? 'bg-green-500/10 text-green-500' :
                                            order.status === 'Shipped' ? 'bg-blue-500/10 text-blue-500' :
                                                'bg-yellow-500/10 text-yellow-500'
                                        }`}>
                                        {order.status}
                                    </span>
                                    <span className="text-white font-black text-sm">${order.total.toFixed(2)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}