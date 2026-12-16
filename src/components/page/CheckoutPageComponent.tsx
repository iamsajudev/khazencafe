"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // রিডাইরেক্টের জন্য
import { ChevronLeft, ShieldCheck, CreditCard, Truck, Lock } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useCartStore } from "@/store/useCartStore";
import { useOrderStore } from "@/store/useOrderStore";

export default function CheckoutPageComponent() {
    const router = useRouter();
    const { cartItems, clearCart } = useCartStore();
    const { addOrder } = useOrderStore();

    // ফর্ম স্টেট
    const [formData, setFormData] = useState({
        email: "",
        phone: "",
        name: "",
        address: "",
        city: "",
        state: "",
        zip: "",
        paymentMethod: "card",
    });

    const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5.00; // $50 এর উপরে ফ্রি শিপিং
    const tax = subtotal * 0.05; // ৫% ট্যাক্স
    const total = subtotal + shipping + tax;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handlePlaceOrder = (e: React.FormEvent) => {
        e.preventDefault();

        if (cartItems.length === 0) return;

        // নতুন অর্ডার তৈরি
        const newOrder = {
            id: `ORD-${Math.floor(Math.random() * 1000000)}`,
            date: new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' }),
            items: cartItems,
            total: total,
            status: 'Processing' as const,
            shippingAddress: {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                city: formData.city,
                state: formData.state,
                zip: formData.zip,
            }
        };

        addOrder(newOrder);

        // অর্ডার সফল হলে কার্ট খালি করুন
        if (clearCart) clearCart();

        // সাকসেস পেজে রিডাইরেক্ট করুন
        router.push("/order-success");
    };

    return (
        <div className="min-h-screen bg-white dark:bg-[#0a0a0a] pb-24">
            <PageHeader
                title="Checkout"
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Checkout" }]}
            />

            <div className="max-w-[1300px] mx-auto px-4 md:px-8 mt-12">
                <Link href="/shop" className="inline-flex items-center gap-2 text-stone-400 hover:text-[#ce893b] mb-8 transition-colors text-sm">
                    <ChevronLeft size={16} /> Continue Shopping
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* বাম দিক: ফর্ম */}
                    <div className="lg:col-span-7">
                        <form onSubmit={handlePlaceOrder} className="space-y-8">
                            {/* Step 1: Contact Info */}
                            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-full bg-[#ce893b]/20 text-[#ce893b] flex items-center justify-center text-sm">1</span>
                                    Contact Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Email Address</label>
                                        <input type="email" name="email" value={formData.email} onChange={handleInputChange} required placeholder="you@example.com" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Phone Number</label>
                                        <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required placeholder="+1 (555) 000-0000" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors" />
                                    </div>
                                </div>
                            </div>

                            {/* Step 2: Shipping Address */}
                            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-full bg-[#ce893b]/20 text-[#ce893b] flex items-center justify-center text-sm">2</span>
                                    Shipping Address
                                </h2>
                                <div className="space-y-5">
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Full Name</label>
                                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} required placeholder="John Doe" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Street Address</label>
                                        <input type="text" name="address" value={formData.address} onChange={handleInputChange} required placeholder="123 Coffee Street" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors" />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                        <div>
                                            <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">City</label>
                                            <input type="text" name="city" value={formData.city} onChange={handleInputChange} required placeholder="New York" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors" />
                                        </div>
                                        <div>
                                            <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">State</label>
                                            <input type="text" name="state" value={formData.state} onChange={handleInputChange} required placeholder="NY" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors" />
                                        </div>
                                        <div>
                                            <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">ZIP Code</label>
                                            <input type="text" name="zip" value={formData.zip} onChange={handleInputChange} required placeholder="10001" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Step 3: Payment */}
                            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-full bg-[#ce893b]/20 text-[#ce893b] flex items-center justify-center text-sm">3</span>
                                    Payment Method
                                </h2>
                                <div className="space-y-4">
                                    <label className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${formData.paymentMethod === 'card' ? 'border-[#ce893b] bg-[#ce893b]/5' : 'border-white/10 hover:border-white/20'}`}>
                                        <input type="radio" name="paymentMethod" value="card" checked={formData.paymentMethod === 'card'} onChange={handleInputChange} className="accent-[#ce893b] w-4 h-4" />
                                        <CreditCard size={20} className="text-[#ce893b]" />
                                        <span className="text-white font-medium text-sm">Credit / Debit Card</span>
                                    </label>
                                    <label className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${formData.paymentMethod === 'cod' ? 'border-[#ce893b] bg-[#ce893b]/5' : 'border-white/10 hover:border-white/20'}`}>
                                        <input type="radio" name="paymentMethod" value="cod" checked={formData.paymentMethod === 'cod'} onChange={handleInputChange} className="accent-[#ce893b] w-4 h-4" />
                                        <span className="text-stone-400 font-medium text-sm">Cash on Delivery</span>
                                    </label>
                                </div>
                            </div>

                            <button type="submit" disabled={cartItems.length === 0} className="w-full flex items-center justify-center gap-2 bg-[#ce893b] disabled:bg-stone-700 disabled:text-stone-400 text-black font-black uppercase tracking-wider text-base py-4 rounded-xl hover:bg-white transition-colors">
                                <Lock size={18} /> Place Order • ${total.toFixed(2)}
                            </button>
                        </form>
                    </div>

                    {/* ডান দিক: অর্ডার সামারি */}
                    <div className="lg:col-span-5">
                        <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8 sticky top-28">
                            <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>

                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                                {cartItems.length === 0 ? (
                                    <p className="text-stone-400 text-sm">Your cart is empty. Add some items to checkout.</p>
                                ) : (
                                    cartItems.map((item) => (
                                        <div key={item.id} className="flex gap-4">
                                            <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover border border-white/10" />
                                            <div className="flex-1">
                                                <h4 className="text-white font-bold text-sm">{item.name}</h4>
                                                <p className="text-stone-500 text-xs">Qty: {item.quantity}</p>
                                                <p className="text-[#ce893b] font-bold text-sm mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="border-t border-white/10 mt-6 pt-6 space-y-3 text-sm">
                                <div className="flex justify-between text-stone-400">
                                    <span>Subtotal</span>
                                    <span className="text-white">${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-stone-400">
                                    <span>Shipping</span>
                                    <span className="text-white">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-stone-400">
                                    <span>Tax (5%)</span>
                                    <span className="text-white">${tax.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="border-t border-white/10 mt-6 pt-6 flex justify-between items-center">
                                <span className="text-white font-bold">Total</span>
                                <span className="text-2xl font-black text-[#ce893b]">${total.toFixed(2)}</span>
                            </div>

                            <div className="mt-6 space-y-3">
                                <div className="flex items-center gap-2 text-xs text-stone-500">
                                    <ShieldCheck size={14} className="text-[#ce893b]" /> Secure checkout
                                </div>
                                <div className="flex items-center gap-2 text-xs text-stone-500">
                                    <Truck size={14} className="text-[#ce893b]" /> Fast delivery within 2-3 days
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}