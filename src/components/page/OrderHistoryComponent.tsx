"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Package,
    ShoppingBag,
    Eye,
    Truck,
    X,
    Printer,
    MapPin,
    CreditCard,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrderStore, Order } from "@/store/useOrderStore";
import OptimizedImage from "@/components/ui/OptimizedImage";

export default function OrderHistoryComponent() {
    const router = useRouter();
    const { isAuthenticated } = useAuthStore();
    const { orders } = useOrderStore();
    const [isMounted, setIsMounted] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    useEffect(() => {
        queueMicrotask(() => setIsMounted(true));
        if (!isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, router]);

    if (!isMounted || !isAuthenticated) return null;

    const handlePrint = () => {
        setTimeout(() => {
            window.print();
        }, 300);
    };

    if (orders.length === 0) {
        return (
            <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-3xl p-12 text-center shadow-xs dark:shadow-none transition-colors duration-300">
                <div className="w-20 h-20 rounded-full bg-[#faf8f5] dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center justify-center mx-auto mb-6">
                    <Package size={32} className="text-stone-400 dark:text-stone-500" />
                </div>
                <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-3">
                    No orders yet
                </h2>
                <p className="text-stone-600 dark:text-stone-400 mb-8 max-w-sm mx-auto">
                    You haven&apos;t placed any orders. Start exploring our menu
                    and treat yourself!
                </p>
                <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm px-8 py-3.5 rounded-xl hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                >
                    <ShoppingBag size={18} /> Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 text-stone-900 dark:text-white">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-black text-stone-900 dark:text-white">
                    Order History
                </h1>
                <p className="text-stone-600 dark:text-stone-400 text-sm">
                    {orders.length} {orders.length === 1 ? "order" : "orders"}
                </p>
            </div>

            {orders.map((order) => (
                <div
                    key={order.id}
                    className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-xs dark:shadow-none transition-colors duration-300"
                >
                    {/* অর্ডার হেডার */}
                    <div className="bg-[#faf8f5] dark:bg-[#1a1a1a] p-6 border-b border-stone-200 dark:border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">
                                Order Number
                            </p>
                            <p className="text-lg font-black text-stone-900 dark:text-white">
                                {order.id}
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">
                                    Date
                                </p>
                                <p className="text-sm font-medium text-stone-900 dark:text-white">
                                    {order.date}
                                </p>
                            </div>
                            <span
                                className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full ${
                                    order.status === "Delivered"
                                        ? "bg-green-500/15 text-green-700 dark:text-green-400"
                                        : order.status === "Shipped"
                                          ? "bg-blue-500/15 text-blue-700 dark:text-blue-400"
                                          : "bg-amber-500/15 text-amber-700 dark:text-yellow-400"
                                }`}
                            >
                                {order.status}
                            </span>
                        </div>
                    </div>

                    {/* অর্ডার আইটেম সামারি */}
                    <div className="p-6">
                        <div className="space-y-3 mb-6">
                            {order.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center gap-4"
                                >
                                    <OptimizedImage
                                        fill={false}
                                        width={64}
                                        height={64}
                                        sizes="64px"
                                        src={item.image}
                                        alt={item.name}
                                        className="w-16 h-16 rounded-lg object-cover border border-stone-200 dark:border-white/10"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-stone-900 dark:text-white font-bold text-sm truncate">
                                            {item.name}
                                        </p>
                                        <p className="text-stone-500 text-xs">
                                            Qty: {item.quantity}
                                        </p>
                                    </div>
                                    <p className="text-[#b87328] dark:text-[#ce893b] font-bold text-sm">
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* অর্ডার ফুটার */}
                        <div className="pt-6 border-t border-stone-200 dark:border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-2 text-sm">
                                <Truck
                                    size={16}
                                    className="text-[#b87328] dark:text-[#ce893b] shrink-0"
                                />
                                <span className="text-stone-600 dark:text-stone-400">
                                    Delivering to:{" "}
                                    <span className="text-stone-900 dark:text-white font-medium">
                                        {order.shippingAddress.city}
                                    </span>
                                </span>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <p className="text-xs text-stone-500 uppercase tracking-wider">
                                        Total
                                    </p>
                                    <p className="text-xl font-black text-[#b87328] dark:text-[#ce893b]">
                                        ${order.total.toFixed(2)}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    data-no-loader
                                    onClick={() => setSelectedOrder(order)}
                                    className="flex items-center gap-2 text-sm text-stone-900 dark:text-white hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors font-bold uppercase tracking-wider cursor-pointer"
                                >
                                    <Eye size={16} /> Details
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {/* অর্ডার ডিটেইলস মডাল */}
            {selectedOrder && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print:p-0 print:bg-white print:block">
                    {/* স্ক্রিনে দেখানোর জন্য মডাল */}
                    <div className="relative w-full max-w-2xl bg-white dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/10 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto print:hidden">
                        {/* ক্লোজ বাটন */}
                        <button
                            type="button"
                            data-no-loader
                            onClick={() => setSelectedOrder(null)}
                            aria-label="Close order details"
                            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#faf8f5] dark:bg-white/5 hover:bg-stone-200 dark:hover:bg-white/10 border border-stone-200 dark:border-white/10 flex items-center justify-center text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white transition-colors z-10 cursor-pointer"
                        >
                            <X size={20} />
                        </button>

                        <div className="p-6 md:p-8">
                            {/* মডাল হেডার */}
                            <div className="mb-6 pr-12">
                                <span className="text-xs font-bold uppercase tracking-widest text-[#b87328] dark:text-[#ce893b]">
                                    Order Details
                                </span>
                                <h2 className="text-2xl font-black text-stone-900 dark:text-white mt-1">
                                    {selectedOrder.id}
                                </h2>
                                <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
                                    Placed on {selectedOrder.date}
                                </p>
                            </div>

                            {/* স্ট্যাটাস */}
                            <div className="mb-8 p-4 rounded-xl bg-[#faf8f5] dark:bg-white/5 border border-stone-200 dark:border-white/10 flex flex-wrap justify-between items-center gap-3">
                                <div className="flex items-center gap-3">
                                    <Package
                                        className="text-[#b87328] dark:text-[#ce893b]"
                                        size={20}
                                    />
                                    <div>
                                        <p className="text-xs text-stone-500 uppercase tracking-wider">
                                            Status
                                        </p>
                                        <p className="text-stone-900 dark:text-white font-bold text-sm">
                                            {selectedOrder.status}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    data-no-loader
                                    onClick={handlePrint}
                                    className="flex items-center gap-2 bg-white dark:bg-white/5 hover:bg-stone-100 dark:hover:bg-white/10 text-stone-900 dark:text-white text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition-colors border border-stone-300 dark:border-white/10 cursor-pointer"
                                >
                                    <Printer size={14} /> Print Invoice
                                </button>
                            </div>

                            {/* আইটেম লিস্ট */}
                            <div className="mb-8">
                                <h3 className="text-sm font-bold text-stone-900 dark:text-white uppercase tracking-wider mb-4 border-b border-stone-200 dark:border-white/10 pb-2">
                                    Items
                                </h3>
                                <div className="space-y-4">
                                    {selectedOrder.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex gap-4"
                                        >
                                            <OptimizedImage
                                                fill={false}
                                                width={64}
                                                height={64}
                                                sizes="64px"
                                                src={item.image}
                                                alt={item.name}
                                                className="w-16 h-16 rounded-lg object-cover border border-stone-200 dark:border-white/10"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-stone-900 dark:text-white font-bold text-sm truncate">
                                                    {item.name}
                                                </p>
                                                <p className="text-stone-500 text-xs">
                                                    Qty: {item.quantity}
                                                </p>
                                            </div>
                                            <p className="text-[#b87328] dark:text-[#ce893b] font-bold text-sm">
                                                ${(item.price * item.quantity).toFixed(2)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* শিপিং ও পেমেন্ট */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-stone-200 dark:border-white/10">
                                <div>
                                    <h3 className="text-sm font-bold text-stone-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <MapPin
                                            size={14}
                                            className="text-[#b87328] dark:text-[#ce893b]"
                                        />{" "}
                                        Shipping Address
                                    </h3>
                                    <p className="text-stone-800 dark:text-stone-300 text-sm font-medium">
                                        {selectedOrder.shippingAddress.name}
                                    </p>
                                    <p className="text-stone-600 dark:text-stone-500 text-sm mt-1">
                                        {selectedOrder.shippingAddress.address}
                                    </p>
                                    <p className="text-stone-600 dark:text-stone-500 text-sm">
                                        {selectedOrder.shippingAddress.city},{" "}
                                        {selectedOrder.shippingAddress.state}{" "}
                                        {selectedOrder.shippingAddress.zip}
                                    </p>
                                    <p className="text-stone-600 dark:text-stone-500 text-sm mt-1">
                                        {selectedOrder.shippingAddress.phone}
                                    </p>
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-stone-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <CreditCard
                                            size={14}
                                            className="text-[#b87328] dark:text-[#ce893b]"
                                        />{" "}
                                        Payment Summary
                                    </h3>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-stone-600 dark:text-stone-500">
                                            Subtotal
                                        </span>
                                        <span className="text-stone-900 dark:text-white">
                                            ${selectedOrder.total.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-stone-600 dark:text-stone-500">
                                            Shipping
                                        </span>
                                        <span className="text-stone-900 dark:text-white">
                                            Free
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm mt-3 pt-3 border-t border-stone-200 dark:border-white/10">
                                        <span className="text-stone-900 dark:text-white font-bold">
                                            Total
                                        </span>
                                        <span className="text-[#b87328] dark:text-[#ce893b] font-black text-lg">
                                            ${selectedOrder.total.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ====== প্রিন্ট-অনলি ইনভয়েস (স্ক্রিনে দেখা যাবে না, শুধু প্রিন্টে আসবে) ====== */}
                    <div
                        id="print-invoice-area"
                        className="hidden print:block p-8 bg-white text-black w-full max-w-3xl mx-auto"
                    >
                        <div className="flex justify-between items-start border-b-2 border-gray-300 pb-6 mb-6">
                            <div>
                                <h1 className="text-3xl font-black text-black">
                                    KHAZEN CAFE
                                </h1>
                                <p className="text-sm text-gray-600 mt-1">
                                    123 Coffee Street, NY 10001
                                </p>
                                <p className="text-sm text-gray-600">
                                    hello@khazencafe.com
                                </p>
                                <p className="text-sm text-gray-600">
                                    (208) 555-0112
                                </p>
                            </div>
                            <div className="text-right">
                                <h2 className="text-3xl font-bold text-black uppercase">
                                    Invoice
                                </h2>
                                <p className="text-sm text-gray-600 mt-1">
                                    #{selectedOrder.id}
                                </p>
                                <p className="text-sm text-gray-600">
                                    {selectedOrder.date}
                                </p>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                                Bill To
                            </h3>
                            <p className="text-sm font-bold text-black">
                                {selectedOrder.shippingAddress.name}
                            </p>
                            <p className="text-sm text-gray-600">
                                {selectedOrder.shippingAddress.address}
                            </p>
                            <p className="text-sm text-gray-600">
                                {selectedOrder.shippingAddress.city},{" "}
                                {selectedOrder.shippingAddress.state}{" "}
                                {selectedOrder.shippingAddress.zip}
                            </p>
                            <p className="text-sm text-gray-600">
                                {selectedOrder.shippingAddress.phone}
                            </p>
                        </div>

                        <table className="w-full mb-8">
                            <thead>
                                <tr className="border-b-2 border-gray-300">
                                    <th className="text-left py-3 text-xs font-bold text-gray-500 uppercase tracking-widest">
                                        Item
                                    </th>
                                    <th className="text-center py-3 text-xs font-bold text-gray-500 uppercase tracking-widest">
                                        Qty
                                    </th>
                                    <th className="text-right py-3 text-xs font-bold text-gray-500 uppercase tracking-widest">
                                        Price
                                    </th>
                                    <th className="text-right py-3 text-xs font-bold text-gray-500 uppercase tracking-widest">
                                        Total
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedOrder.items.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-b border-gray-200"
                                    >
                                        <td className="py-3 text-sm text-black font-medium">
                                            {item.name}
                                        </td>
                                        <td className="text-center py-3 text-sm text-gray-600">
                                            {item.quantity}
                                        </td>
                                        <td className="text-right py-3 text-sm text-gray-600">
                                            ${item.price.toFixed(2)}
                                        </td>
                                        <td className="text-right py-3 text-sm font-bold text-black">
                                            $
                                            {(item.price * item.quantity).toFixed(
                                                2
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="flex justify-end">
                            <div className="w-1/2">
                                <div className="flex justify-between py-2 text-sm">
                                    <span className="text-gray-600">
                                        Subtotal
                                    </span>
                                    <span className="text-black font-medium">
                                        ${selectedOrder.total.toFixed(2)}
                                    </span>
                                </div>
                                <div className="flex justify-between py-2 text-sm">
                                    <span className="text-gray-600">
                                        Shipping
                                    </span>
                                    <span className="text-black font-medium">
                                        Free
                                    </span>
                                </div>
                                <div className="flex justify-between py-3 border-t-2 border-gray-300 mt-2">
                                    <span className="text-lg font-bold text-black">
                                        Total
                                    </span>
                                    <span className="text-lg font-black text-black">
                                        ${selectedOrder.total.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 pt-6 border-t border-gray-300 text-center">
                            <p className="text-sm text-gray-500">
                                Thank you for your purchase!
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                                For any inquiries, please contact
                                hello@khazencafe.com
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}