"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    Search,
    Package,
    CheckCircle2,
    Clock,
    Truck,
    ChefHat,
    XCircle,
    MapPin,
    Phone,
    Mail,
    Receipt,
    ArrowRight,
    AlertCircle,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";

interface NormalizedOrderItem {
    id: string | number;
    name: string;
    quantity: number;
    price: string;
    image?: string | null;
}

interface NormalizedTimelineStep {
    title: string;
    description?: string;
    timestamp?: string;
    completed: boolean;
    active: boolean;
}

interface NormalizedTrackingOrder {
    orderNumber: string;
    trackingCode?: string;
    status: string;
    paymentStatus?: string;
    paymentMethod?: string;
    createdAt?: string;
    estimatedDelivery?: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    shippingAddress?: string;
    subtotal?: string;
    shippingFee?: string;
    discount?: string;
    total?: string;
    items: NormalizedOrderItem[];
    timeline: NormalizedTimelineStep[];
}

const DEFAULT_STEPS = [
    {
        key: "pending",
        title: "Order Placed",
        description: "We have received your order and are verifying details.",
    },
    {
        key: "processing",
        title: "Preparing Order",
        description: "Our baristas and bakers are freshly crafting your items.",
    },
    {
        key: "shipped",
        title: "Out for Delivery",
        description: "Your package is on the way to your destination.",
    },
    {
        key: "delivered",
        title: "Delivered",
        description: "Order delivered. Enjoy your Khazen Cafe experience!",
    },
];

function formatMoney(val: unknown): string | undefined {
    if (val === null || val === undefined || val === "") return undefined;
    if (typeof val === "string") {
        const trimmed = val.trim();
        if (!trimmed) return undefined;
        if (/[$€£৳]/.test(trimmed)) return trimmed;
        const num = Number(trimmed);
        return Number.isNaN(num) ? trimmed : `$${num.toFixed(2)}`;
    }
    if (typeof val === "number") {
        return `$${val.toFixed(2)}`;
    }
    return String(val);
}

function formatDateLabel(raw?: string | null): string | undefined {
    if (!raw) return undefined;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return String(raw);
    return parsed.toLocaleString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getStatusStepIndex(statusRaw: string): number {
    const s = statusRaw.toLowerCase();
    if (s.includes("cancel") || s.includes("fail") || s.includes("refund")) {
        return -1;
    }
    if (s.includes("deliver") || s.includes("complet")) {
        return 3;
    }
    if (
        s.includes("ship") ||
        s.includes("transit") ||
        s.includes("out_for_delivery") ||
        s.includes("out for delivery") ||
        s.includes("dispatch")
    ) {
        return 2;
    }
    if (
        s.includes("process") ||
        s.includes("prepar") ||
        s.includes("confirm") ||
        s.includes("pack") ||
        s.includes("brew")
    ) {
        return 1;
    }
    return 0;
}

function normalizeTrackingPayload(
    json: unknown,
    fallbackQuery: string
): NormalizedTrackingOrder | null {
    if (!json) return null;
    if (typeof json !== "object") return null;
    const record = json as Record<string, unknown>;
    const data = typeof record.data === "object" && record.data !== null
        ? record.data as Record<string, unknown>
        : null;
    const order = typeof record.order === "object" && record.order !== null
        ? record.order as Record<string, unknown>
        : null;
    const dataOrder = typeof data?.order === "object" && data.order !== null
        ? data.order as Record<string, unknown>
        : null;
    const tracking = typeof record.tracking === "object" && record.tracking !== null
        ? record.tracking as Record<string, unknown>
        : null;

    const root =
        order
            ? order
            : dataOrder
                ? dataOrder
                : data && !Array.isArray(data)
                    ? data
                    : tracking
                        ? tracking
                        : !Array.isArray(record)
                            ? record
                            : null;

    if (!root) return null;

    const orderNumber = String(
        root.order_number ||
        root.order_no ||
        root.invoice_no ||
        root.code ||
        root.id ||
        fallbackQuery
    ).trim();

    if (!orderNumber && !root.status && !root.order_status) {
        return null;
    }

    const rawStatus = String(
        root.status || root.order_status || root.delivery_status || "Pending"
    ).trim();

    const stepIndex = getStatusStepIndex(rawStatus);

    const rawHistories: Record<string, unknown>[] = Array.isArray(root.histories)
        ? root.histories
        : Array.isArray(root.status_histories)
            ? root.status_histories
            : Array.isArray(root.timeline)
                ? root.timeline
                : Array.isArray(root.events)
                    ? root.events
                    : [];

    const timeline: NormalizedTimelineStep[] =
        rawHistories.length > 0
            ? rawHistories.map((h, idx) => ({
                title: String(
                    h.status || h.title || h.label || `Step ${idx + 1}`
                ),
                description: typeof (h.note || h.comment || h.description) === "string"
                    ? String(h.note || h.comment || h.description)
                    : undefined,
                timestamp: formatDateLabel(
                    String(h.created_at || h.updated_at || h.date || h.timestamp || "")
                ),
                completed: true,
                active: idx === rawHistories.length - 1,
            }))
            : DEFAULT_STEPS.map((step, idx) => ({
                title: step.title,
                description: step.description,
                completed: stepIndex >= idx,
                active: stepIndex === idx,
            }));

    const rawItems: Record<string, unknown>[] = Array.isArray(root.items)
        ? root.items
        : Array.isArray(root.order_items)
            ? root.order_items
            : Array.isArray(root.products)
                ? root.products
                : [];

    const items: NormalizedOrderItem[] = rawItems.map((it, idx) => {
        const product = typeof it.product === "object" && it.product !== null
            ? it.product as Record<string, unknown>
            : null;
        const featuredImage = typeof product?.featured_image === "object" && product.featured_image !== null
            ? product.featured_image as Record<string, unknown>
            : null;
        return {
        id: typeof it.id === "number" || typeof it.id === "string" ? it.id : idx,
        name: String(
            it.product_name || it.name || product?.name || `Item #${idx + 1}`
        ),
        quantity: Number(it.quantity ?? it.qty ?? 1),
        price:
            formatMoney(
                it.subtotal ?? it.total ?? it.unit_price ?? it.price ?? 0
            ) || "$0.00",
        image: typeof (it.image || it.image_url || product?.primary_image || featuredImage?.url) === "string"
            ? String(it.image || it.image_url || product?.primary_image || featuredImage?.url)
            : null,
        };
    });

    const addrObj = root.shipping_address || root.address;
    const addressRecord = typeof addrObj === "object" && addrObj !== null
        ? addrObj as Record<string, unknown>
        : null;
    const shippingAddress =
        typeof addrObj === "string"
            ? addrObj
            : addressRecord
                ? [
                    addressRecord.address_line_1 || addressRecord.street || addressRecord.address,
                    addressRecord.city,
                    addressRecord.state,
                    addressRecord.postal_code || addressRecord.zip,
                    addressRecord.country,
                ]
                    .filter((value): value is string | number => value !== null && value !== undefined && value !== "")
                    .map(String)
                    .join(", ")
                : undefined;

    const customer = typeof root.customer === "object" && root.customer !== null
        ? root.customer as Record<string, unknown>
        : null;

    return {
        orderNumber,
        trackingCode: typeof (root.tracking_number || root.tracking_code) === "string"
            ? String(root.tracking_number || root.tracking_code)
            : undefined,
        status: rawStatus,
        paymentStatus: typeof root.payment_status === "string" ? root.payment_status : undefined,
        paymentMethod: typeof root.payment_method === "string" ? root.payment_method : undefined,
        createdAt: formatDateLabel(String(root.created_at || root.order_date || "")),
        estimatedDelivery: formatDateLabel(
            String(root.estimated_delivery || root.expected_delivery_at || "")
        ),
        customerName:
            typeof (root.customer_name || customer?.name || root.billing_name) === "string"
                ? String(root.customer_name || customer?.name || root.billing_name)
                : undefined,
        customerEmail:
            typeof (root.customer_email || root.email || customer?.email) === "string"
                ? String(root.customer_email || root.email || customer?.email)
                : undefined,
        customerPhone:
            typeof (root.customer_phone || root.phone || customer?.phone) === "string"
                ? String(root.customer_phone || root.phone || customer?.phone)
                : undefined,
        shippingAddress,
        subtotal: formatMoney(root.subtotal),
        shippingFee: formatMoney(root.shipping_amount ?? root.shipping_cost),
        discount: formatMoney(root.discount_amount ?? root.discount),
        total: formatMoney(
            root.grand_total ?? root.total_amount ?? root.total
        ),
        items,
        timeline,
    };
}

export default function TrackingOrderComponent() {
    const searchParams = useSearchParams();

    const [orderInput, setOrderInput] = useState("");
    const [contactInput, setContactInput] = useState("");
    const [orderData, setOrderData] = useState<NormalizedTrackingOrder | null>(
        null
    );
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const trackOrder = useCallback(
        async (rawOrderNumber: string, rawContact?: string) => {
            const cleanOrder = rawOrderNumber.trim();
            const cleanContact = (rawContact || "").trim();

            if (!cleanOrder) {
                setError("Please enter your order number or tracking code.");
                return;
            }

            setIsLoading(true);
            setError("");
            setOrderData(null);

            const params = new URLSearchParams();
            params.set("order_number", cleanOrder);
            params.set("tracking_number", cleanOrder);
            params.set("code", cleanOrder);

            if (cleanContact) {
                if (cleanContact.includes("@")) {
                    params.set("email", cleanContact);
                } else {
                    params.set("phone", cleanContact);
                }
            }

            const queryString = params.toString();
            const endpoints = [
                `https://admin.khazencafe.com/api/v1/storefront/tracking?${queryString}`,
                `/api/v1/storefront/tracking?${queryString}`,
            ];

            let lastErrorMessage =
                "We couldn't find an order matching those details. Please check your order number and try again.";

            for (const endpoint of endpoints) {
                try {
                    const res = await fetch(endpoint, {
                        method: "GET",
                        headers: { Accept: "application/json" },
                        cache: "no-store",
                    });

                    const json = await res.json().catch(() => null);

                    if (!res.ok) {
                        if (json?.message) {
                            lastErrorMessage = String(json.message);
                        } else if (json?.errors) {
                            const firstErr = Object.values(json.errors)
                                .flat()
                                .find(Boolean);
                            if (firstErr) lastErrorMessage = String(firstErr);
                        }
                        continue;
                    }

                    const normalized = normalizeTrackingPayload(
                        json,
                        cleanOrder
                    );
                    if (normalized) {
                        setOrderData(normalized);
                        setIsLoading(false);
                        return;
                    }
                } catch {
                    // Try next endpoint
                }
            }

            setError(lastErrorMessage);
            setIsLoading(false);
        },
        []
    );

    useEffect(() => {
        const paramOrder =
            searchParams.get("order_number") ||
            searchParams.get("tracking_number") ||
            searchParams.get("code") ||
            "";
        const paramContact =
            searchParams.get("email") || searchParams.get("phone") || "";

        if (paramOrder) {
            queueMicrotask(() => {
                setOrderInput(paramOrder);
                if (paramContact) setContactInput(paramContact);
                trackOrder(paramOrder, paramContact);
            });
        }
    }, [searchParams, trackOrder]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        trackOrder(orderInput, contactInput);
    };

    const isCancelled =
        orderData !== null && getStatusStepIndex(orderData.status) === -1;

    return (
        <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white pb-24 transition-colors duration-300">
            <PageHeader
                title="Track Your Order"
                subtitle="Enter your order number or tracking code to see live updates on your Khazen Cafe order."
                breadcrumbs={[
                    { label: "Home", href: "/" },
                    { label: "Track Order" },
                ]}
                bgImage="https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=1920&auto=format&fit=crop"
            />

            <div className="max-w-[1100px] mx-auto px-4 md:px-8 mt-14">
                {/* ট্র্যাকিং ফর্ম কার্ড */}
                <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-6 md:p-10 shadow-xs dark:shadow-none transition-colors duration-300">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-[#ce893b]/15 dark:bg-[#ce893b]/10 flex items-center justify-center text-[#b87328] dark:text-[#ce893b]">
                            <Package size={20} />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black text-stone-900 dark:text-white">
                            Order Lookup
                        </h2>
                    </div>
                    <p className="text-sm text-stone-600 dark:text-stone-400 mb-8">
                        Find your order number in your confirmation email or SMS
                        receipt.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                    >
                        <div className="md:col-span-5">
                            <label className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2 block">
                                Order Number / Tracking Code *
                            </label>
                            <div className="relative">
                                <Receipt
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. ORD-2026-00124"
                                    value={orderInput}
                                    onChange={(e) =>
                                        setOrderInput(e.target.value)
                                    }
                                    className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-4">
                            <label className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2 block">
                                Email or Phone (Optional)
                            </label>
                            <div className="relative">
                                <Mail
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                                />
                                <input
                                    type="text"
                                    placeholder="you@example.com or phone"
                                    value={contactInput}
                                    onChange={(e) =>
                                        setContactInput(e.target.value)
                                    }
                                    className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-3">
                            <button
                                type="submit"
                                data-no-loader
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black disabled:opacity-60 text-black font-bold uppercase tracking-wider text-xs py-4 px-6 rounded-xl transition-all duration-300 cursor-pointer"
                            >
                                {isLoading ? (
                                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Search size={16} /> Track Order
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* এরর মেসেজ */}
                    {error && (
                        <div className="mt-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-3">
                            <AlertCircle size={18} className="shrink-0 mt-0.5" />
                            <div>
                                <p className="font-bold">Order Not Found</p>
                                <p className="mt-0.5">{error}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ট্র্যাকিং রেজাল্ট */}
                {orderData && (
                    <div className="mt-10 space-y-8">
                        {/* স্ট্যাটাস ওভারভিউ হেডার */}
                        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xs dark:shadow-none">
                            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200 dark:border-white/10">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                                        Order Reference
                                    </p>
                                    <h3 className="text-2xl font-black text-stone-900 dark:text-white">
                                        #{orderData.orderNumber}
                                    </h3>
                                    {orderData.trackingCode &&
                                        orderData.trackingCode !==
                                        orderData.orderNumber && (
                                            <p className="text-xs text-stone-500 mt-1">
                                                Tracking Code:{" "}
                                                <span className="font-semibold text-stone-700 dark:text-stone-300">
                                                    {orderData.trackingCode}
                                                </span>
                                            </p>
                                        )}
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    {orderData.paymentStatus && (
                                        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#faf8f5] dark:bg-white/5 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-white/10">
                                            Payment: {orderData.paymentStatus}
                                        </span>
                                    )}
                                    <span
                                        className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${isCancelled
                                                ? "bg-red-500/15 text-red-600 dark:text-red-400"
                                                : "bg-[#ce893b] text-black"
                                            }`}
                                    >
                                        {isCancelled ? (
                                            <XCircle size={14} />
                                        ) : (
                                            <CheckCircle2 size={14} />
                                        )}
                                        {orderData.status}
                                    </span>
                                </div>
                            </div>

                            {/* মেটা গ্রিড */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-sm">
                                <div>
                                    <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">
                                        Order Date
                                    </p>
                                    <p className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                                        <Clock
                                            size={15}
                                            className="text-[#b87328] dark:text-[#ce893b]"
                                        />
                                        {orderData.createdAt || "Recently Placed"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">
                                        Estimated Delivery
                                    </p>
                                    <p className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                                        <Truck
                                            size={15}
                                            className="text-[#b87328] dark:text-[#ce893b]"
                                        />
                                        {orderData.estimatedDelivery ||
                                            "Standard Delivery"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-stone-500 uppercase tracking-wider mb-1">
                                        Order Total
                                    </p>
                                    <p className="font-black text-lg text-[#b87328] dark:text-[#ce893b]">
                                        {orderData.total || "—"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* টাইমলাইন এবং ডিটেইলস গ্রিড */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            {/* বাম কলাম: প্রোগ্রেস টাইমলাইন */}
                            <div className="lg:col-span-7 bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xs dark:shadow-none">
                                <h4 className="text-lg font-black text-stone-900 dark:text-white mb-6 flex items-center gap-2">
                                    <ChefHat
                                        size={20}
                                        className="text-[#b87328] dark:text-[#ce893b]"
                                    />
                                    Shipment & Preparation Progress
                                </h4>

                                {isCancelled ? (
                                    <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm">
                                        <p className="font-bold mb-1">
                                            This order has been cancelled.
                                        </p>
                                        <p>
                                            If you have any questions regarding
                                            this cancellation or refund, please{" "}
                                            <Link
                                                href="/contact"
                                                className="underline font-bold"
                                            >
                                                contact our support team
                                            </Link>
                                            .
                                        </p>
                                    </div>
                                ) : (
                                    <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-[13px] before:top-2 before:bottom-2 before:w-0.5 before:bg-stone-200 dark:before:bg-white/10">
                                        {orderData.timeline.map((step, idx) => (
                                            <div
                                                key={`${step.title}-${idx}`}
                                                className="relative"
                                            >
                                                <span
                                                    className={`absolute -left-8 top-0.5 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${step.completed
                                                            ? "bg-[#ce893b] border-[#ce893b] text-black"
                                                            : "bg-[#faf8f5] dark:bg-[#1a1a1a] border-stone-300 dark:border-white/20 text-stone-400"
                                                        }`}
                                                >
                                                    {step.completed ? (
                                                        <CheckCircle2
                                                            size={14}
                                                        />
                                                    ) : (
                                                        <span className="w-2 h-2 rounded-full bg-current" />
                                                    )}
                                                </span>

                                                <div>
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <h5
                                                            className={`font-bold text-base ${step.completed
                                                                    ? "text-stone-900 dark:text-white"
                                                                    : "text-stone-400 dark:text-stone-500"
                                                                }`}
                                                        >
                                                            {step.title}
                                                        </h5>
                                                        {step.timestamp && (
                                                            <span className="text-xs text-stone-500">
                                                                {step.timestamp}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {step.description && (
                                                        <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                                                            {step.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* ডান কলাম: ডেলিভারি ও আইটেম সামারি */}
                            <div className="lg:col-span-5 space-y-6">
                                {(orderData.customerName ||
                                    orderData.shippingAddress ||
                                    orderData.customerPhone) && (
                                        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-6 shadow-xs dark:shadow-none space-y-3">
                                            <h4 className="text-sm font-black uppercase tracking-wider text-stone-900 dark:text-white pb-2 border-b border-stone-200 dark:border-white/10">
                                                Delivery Details
                                            </h4>
                                            {orderData.customerName && (
                                                <p className="font-bold text-stone-900 dark:text-white text-sm">
                                                    {orderData.customerName}
                                                </p>
                                            )}
                                            {orderData.shippingAddress && (
                                                <p className="text-sm text-stone-600 dark:text-stone-400 flex items-start gap-2">
                                                    <MapPin
                                                        size={16}
                                                        className="text-[#b87328] dark:text-[#ce893b] shrink-0 mt-0.5"
                                                    />
                                                    <span>
                                                        {orderData.shippingAddress}
                                                    </span>
                                                </p>
                                            )}
                                            {orderData.customerPhone && (
                                                <p className="text-sm text-stone-600 dark:text-stone-400 flex items-center gap-2">
                                                    <Phone
                                                        size={15}
                                                        className="text-[#b87328] dark:text-[#ce893b]"
                                                    />
                                                    <span>
                                                        {orderData.customerPhone}
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                    )}

                                <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl p-6 shadow-xs dark:shadow-none">
                                    <h4 className="text-sm font-black uppercase tracking-wider text-stone-900 dark:text-white pb-3 mb-4 border-b border-stone-200 dark:border-white/10">
                                        Order Items ({orderData.items.length})
                                    </h4>

                                    {orderData.items.length === 0 ? (
                                        <p className="text-sm text-stone-500">
                                            Itemized breakdown not available for
                                            this order.
                                        </p>
                                    ) : (
                                        <div className="space-y-4">
                                            {orderData.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center justify-between gap-3 text-sm"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-stone-900 dark:text-white truncate">
                                                            {item.name}
                                                        </p>
                                                        <p className="text-xs text-stone-500">
                                                            Qty: {item.quantity}
                                                        </p>
                                                    </div>
                                                    <span className="font-bold text-stone-900 dark:text-white shrink-0">
                                                        {item.price}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {orderData.total && (
                                        <div className="mt-5 pt-4 border-t border-stone-200 dark:border-white/10 space-y-2 text-sm">
                                            {orderData.subtotal && (
                                                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                                                    <span>Subtotal</span>
                                                    <span>
                                                        {orderData.subtotal}
                                                    </span>
                                                </div>
                                            )}
                                            {orderData.shippingFee && (
                                                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                                                    <span>Shipping</span>
                                                    <span>
                                                        {orderData.shippingFee}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex justify-between font-black text-base text-stone-900 dark:text-white pt-2 border-t border-stone-200/80 dark:border-white/5">
                                                <span>Total</span>
                                                <span className="text-[#b87328] dark:text-[#ce893b]">
                                                    {orderData.total}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl p-5 flex items-center justify-between gap-4">
                                    <p className="text-xs text-stone-600 dark:text-stone-400">
                                        Need help with your delivery?
                                    </p>
                                    <Link
                                        href="/contact"
                                        className="text-xs font-bold uppercase tracking-wider text-[#b87328] dark:text-[#ce893b] hover:underline inline-flex items-center gap-1 shrink-0"
                                    >
                                        Contact Us <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}