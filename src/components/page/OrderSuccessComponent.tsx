"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { CheckCircle2, Package, MapPin, CreditCard, ArrowRight, Home, ShoppingBag, Truck } from "lucide-react";
import { useOrderStore } from "@/store/useOrderStore";
import PageHeader from "@/components/ui/PageHeader";
import OptimizedImage from "@/components/ui/OptimizedImage";

export default function OrderSuccessComponent() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { orders } = useOrderStore();

    // সর্বশেষ অর্ডারটি নিন
    const latestOrder = orders.length > 0 ? orders[0] : null;

    useEffect(() => {
        // সাকসেস আইকন এবং কার্ডের অ্যানিমেশন
        const tl = gsap.timeline();
        tl.fromTo(".success-icon",
            { scale: 0, rotation: -180 },
            { scale: 1, rotation: 0, duration: 0.8, ease: "back.out(1.7)" }
        )
            .fromTo(".success-text",
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" },
                "-=0.4"
            )
            .fromTo(".order-detail-card",
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
                "-=0.2"
            );
    }, []);

    return (
        <div ref={containerRef} className="min-h-screen bg-white dark:bg-[#0a0a0a] pb-24">
            <PageHeader
                title="Order Confirmed"
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Order Success" }]}
            />

            <div className="max-w-[800px] mx-auto px-4 md:px-8 mt-12">

                {/* সাকসেস হেডার */}
                <div className="text-center mb-12">
                    <div className="success-icon w-24 h-24 rounded-full bg-[#ce893b]/10 border-4 border-[#ce893b]/20 flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={48} className="text-[#ce893b]" />
                    </div>
                    <h1 className="success-text text-4xl md:text-5xl font-black text-white mb-4">
                        Thank You For Your Order!
                    </h1>
                    <p className="success-text text-stone-400 text-base md:text-lg max-w-lg mx-auto">
                        Your order has been placed successfully. We&apos;ve sent a confirmation email with your order details.
                    </p>
                </div>

                {/* অর্ডার ডিটেইলস কার্ড */}
                {latestOrder && (
                    <div className="order-detail-card bg-[#121212] border border-white/10 rounded-3xl overflow-hidden mb-8">
                        {/* টপ বার (অর্ডার নাম্বার) */}
                        <div className="bg-[#1a1a1a] p-6 border-b border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div>
                                <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">Order Number</p>
                                <p className="text-xl font-black text-white">{latestOrder.id}</p>
                            </div>
                            <div className="text-right sm:text-right w-full sm:w-auto">
                                <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">Order Date</p>
                                <p className="text-sm font-bold text-[#ce893b]">{latestOrder.date}</p>
                            </div>
                        </div>

                        {/* বডি */}
                        <div className="p-6 space-y-6">
                            {/* আইটেম লিস্ট */}
                            <div>
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <ShoppingBag size={16} className="text-[#ce893b]" /> Items Ordered
                                </h3>
                                <div className="space-y-3">
                                    {latestOrder.items.map((item) => (
                                        <div key={item.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
                                            <OptimizedImage
                                                fill={false}
                                                width={56}
                                                height={56}
                                                sizes="56px"
                                                src={item.image}
                                                alt={item.name}
                                                className="w-14 h-14 rounded-lg object-cover"
                                            />
                                            <div className="flex-1">
                                                <p className="text-white font-bold text-sm">{item.name}</p>
                                                <p className="text-stone-500 text-xs">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="text-[#ce893b] font-black">${(item.price * item.quantity).toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* ডেলিভারি ও পেমেন্ট ইনফো */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/10">
                                <div>
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <MapPin size={16} className="text-[#ce893b]" /> Shipping To
                                    </h3>
                                    <p className="text-stone-400 text-sm">{latestOrder.shippingAddress.name}</p>
                                    <p className="text-stone-500 text-sm mt-1">{latestOrder.shippingAddress.address}</p>
                                    <p className="text-stone-500 text-sm">{latestOrder.shippingAddress.city}, {latestOrder.shippingAddress.state} {latestOrder.shippingAddress.zip}</p>
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <CreditCard size={16} className="text-[#ce893b]" /> Payment Summary
                                    </h3>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-stone-500">Total Amount</span>
                                        <span className="text-white font-bold">${latestOrder.total.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-stone-500">Status</span>
                                        <span className="text-[#ce893b] font-bold flex items-center gap-1">
                                            <Package size={14} /> {latestOrder.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* বাটনসমূহ */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        href="/"
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white font-bold uppercase tracking-wider text-sm px-8 py-4 rounded-xl hover:bg-white/10 transition-colors"
                    >
                        <Home size={18} /> Back to Home
                    </Link>
                    <Link
                        href="/shop"
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm px-8 py-4 rounded-xl hover:bg-white transition-colors"
                    >
                        Continue Shopping <ArrowRight size={18} />
                    </Link>
                </div>
            </div>
        </div>
    );
}