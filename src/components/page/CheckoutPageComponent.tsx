"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AlertCircle, CheckCircle2, ChevronLeft, CreditCard, LoaderCircle, Lock, ShieldCheck, Truck } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useCartStore } from "@/store/useCartStore";

type JsonRecord = Record<string, unknown>;

interface ShippingArea {
    country_code: string;
    region_code: string;
    city: string;
    area: string;
    postal_prefix: string;
}

interface ShippingOption {
    id: number;
    name: string;
    amountMinor: number | null;
}

interface CheckoutQuote {
    subtotalMinor: number;
    shippingMinor: number;
    taxMinor: number;
    discountMinor: number;
    totalMinor: number;
}

interface CheckoutForm {
    email: string;
    phone: string;
    name: string;
    address: string;
    regionCode: string;
    area: string;
    zip: string;
    notes: string;
}

type AccountMode = "create" | "signin";

function asRecord(value: unknown): JsonRecord | null {
    return typeof value === "object" && value !== null && !Array.isArray(value)
        ? value as JsonRecord
        : null;
}

function getData(value: unknown): unknown {
    const root = asRecord(value);
    return root?.data ?? value;
}

function findArray(value: unknown, keys: string[]): unknown[] | null {
    const root = asRecord(value);
    const data = asRecord(root?.data);

    for (const record of [root, data]) {
        if (!record) continue;
        for (const key of keys) {
            if (Array.isArray(record[key])) return record[key] as unknown[];
        }
    }

    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(value)) return value;
    return null;
}

function readMinorAmount(record: JsonRecord, keys: string[]): number | null {
    for (const key of keys) {
        const value = record[key];
        if (typeof value === "number" && Number.isFinite(value)) return value;
        if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
            return Number(value);
        }
    }
    return null;
}

function findQuoteRecord(value: unknown): JsonRecord | null {
    const root = asRecord(value);
    if (!root) return null;

    const data = asRecord(root.data);
    const quote = asRecord(root.quote) ?? asRecord(data?.quote);
    const totals = asRecord(root.totals) ?? asRecord(data?.totals) ?? asRecord(quote?.totals);
    return totals ?? quote ?? data ?? root;
}

function parseQuote(value: unknown): CheckoutQuote {
    const record = findQuoteRecord(value);
    if (!record) throw new Error("The checkout quote response was invalid.");

    const subtotalMinor = readMinorAmount(record, ["subtotal_minor"]);
    const shippingMinor = readMinorAmount(record, ["shipping_minor", "shipping_amount_minor"]);
    const taxMinor = readMinorAmount(record, ["tax_minor"]);
    const discountMinor = readMinorAmount(record, ["discount_minor"]);
    const totalMinor = readMinorAmount(record, ["total_minor", "grand_total_minor"]);

    if (
        subtotalMinor === null ||
        shippingMinor === null ||
        taxMinor === null ||
        totalMinor === null
    ) {
        throw new Error("The backend quote did not include complete minor-unit totals.");
    }

    return {
        subtotalMinor,
        shippingMinor,
        taxMinor,
        discountMinor: discountMinor ?? 0,
        totalMinor,
    };
}

async function requestJson(path: string, method = "GET", body?: JsonRecord): Promise<unknown> {
    const response = await fetch(path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        const record = asRecord(payload);
        throw new Error(
            typeof record?.message === "string"
                ? record.message
                : `Request failed (${response.status}).`
        );
    }

    return payload;
}

function formatMoney(minor: number): string {
    return `৳${(minor / 100).toFixed(2)}`;
}

const fieldClassName = "w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors disabled:opacity-50";
const labelClassName = "text-xs text-stone-500 uppercase tracking-wider mb-2 block";

export default function CheckoutPageComponent() {
    const router = useRouter();
    const { cartItems, clearCart, ensureBackendCart, cartSyncError } = useCartStore();
    const [formData, setFormData] = useState<CheckoutForm>({
        email: "",
        phone: "",
        name: "",
        address: "",
        regionCode: "",
        area: "",
        zip: "",
        notes: "",
    });
    const [accountMode, setAccountMode] = useState<AccountMode>("create");
    const [accountPassword, setAccountPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [authenticatedEmail, setAuthenticatedEmail] = useState<string | null>(null);
    const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
    const [isGuestCartMerged, setIsGuestCartMerged] = useState(false);
    const [areas, setAreas] = useState<ShippingArea[]>([]);
    const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
    const [shippingMethodRequired, setShippingMethodRequired] = useState(true);
    const [selectedMethodId, setSelectedMethodId] = useState("");
    const [quote, setQuote] = useState<CheckoutQuote | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingOptions, setIsLoadingOptions] = useState(false);
    const [isQuoting, setIsQuoting] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [quoteError, setQuoteError] = useState<string | null>(null);
    const requestId = useRef(0);
    const idempotencyKey = useRef<{ fingerprint: string; value: string } | null>(null);

    const regions = useMemo(
        () => Array.from(new Set(areas.map((area) => area.region_code))).sort(),
        [areas]
    );
    const availableAreas = useMemo(
        () => areas.filter((area) => area.region_code === formData.regionCode),
        [areas, formData.regionCode]
    );
    const selectedArea = availableAreas.find((area) => area.area === formData.area);
    const cartSignature = cartItems.map((item) => `${item.id}:${item.quantity}`).join("|");
    const canSubmit = Boolean(
        cartItems.length &&
        selectedArea &&
        quote &&
        !isLoadingOptions &&
        !isQuoting &&
        !isSubmitting &&
        (!shippingMethodRequired || selectedMethodId)
    );

    useEffect(() => {
        let isMounted = true;

        Promise.all([
            requestJson("/api/shipping/areas"),
            requestJson("/api/shipping/methods"),
        ])
            .then(([areaPayload, methodPayload]) => {
                const areaRows = findArray(areaPayload, ["areas"])
                    ?.map((value) => asRecord(value))
                    .filter((value): value is JsonRecord => Boolean(value))
                    .map((value) => ({
                        country_code: String(value.country_code ?? ""),
                        region_code: String(value.region_code ?? ""),
                        city: String(value.city ?? ""),
                        area: String(value.area ?? ""),
                        postal_prefix: String(value.postal_prefix ?? ""),
                    }))
                    .filter((area) => area.country_code && area.region_code && area.city && area.area);

                if (!areaRows?.length) {
                    throw new Error("No delivery areas are currently available.");
                }

                const methodData = asRecord(getData(methodPayload));
                if (isMounted) {
                    setAreas(areaRows);
                    setShippingMethodRequired(methodData?.shipping_method_required !== false);
                }
            })
            .catch((requestError: unknown) => {
                if (isMounted) {
                    setError(requestError instanceof Error ? requestError.message : "Unable to load checkout options.");
                }
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        const currentRequestId = ++requestId.current;
        if (!selectedArea || !selectedMethodId || !cartItems.length) {
            return;
        }

        const timer = window.setTimeout(async () => {
            setIsQuoting(true);
            setQuoteError(null);

            try {
                await ensureBackendCart();
                const payload = await requestJson("/api/checkout/quote", "POST", {
                    country_code: selectedArea.country_code,
                    region: selectedArea.region_code,
                    region_code: selectedArea.region_code,
                    city: selectedArea.city,
                    postal_code: formData.zip || selectedArea.postal_prefix,
                    shipping_method_id: Number(selectedMethodId),
                });
                if (requestId.current === currentRequestId) setQuote(parseQuote(payload));
            } catch (requestError) {
                if (requestId.current === currentRequestId) {
                    setQuote(null);
                    setQuoteError(requestError instanceof Error ? requestError.message : "Unable to calculate checkout totals.");
                }
            } finally {
                if (requestId.current === currentRequestId) setIsQuoting(false);
            }
        }, 250);

        return () => window.clearTimeout(timer);
    }, [
        cartSignature,
        cartItems.length,
        ensureBackendCart,
        formData.zip,
        selectedArea,
        selectedMethodId,
    ]);

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const handleRegionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const regionCode = event.target.value;
        setFormData((previous) => ({
            ...previous,
            regionCode,
            area: "",
            zip: "",
        }));
        setShippingOptions([]);
        setSelectedMethodId("");
        setQuote(null);
        setQuoteError(null);
        setError(null);
    };

    const handleAreaChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
        const areaName = event.target.value;
        const area = areas.find((entry) =>
            entry.region_code === formData.regionCode && entry.area === areaName
        );
        setFormData((previous) => ({
            ...previous,
            area: areaName,
            zip: area?.postal_prefix ?? "",
        }));
        setShippingOptions([]);
        setSelectedMethodId("");
        setQuote(null);
        setQuoteError(null);
        setError(null);
        if (!area) return;

        setIsLoadingOptions(true);
        try {
            await ensureBackendCart();
            const payload = await requestJson("/api/shipping/options", "POST", {
                country_code: area.country_code,
                region: area.region_code,
                region_code: area.region_code,
                city: area.city,
                area: area.area,
                postal_code: area.postal_prefix,
            });
            const optionRows = findArray(payload, ["options", "methods", "shipping_options"]);
            if (!optionRows) throw new Error("The backend returned no delivery options.");

            const options = optionRows
                .map((value) => asRecord(value))
                .filter((value): value is JsonRecord => Boolean(value))
                .map((value) => {
                    const id = Number(value.shipping_method_id ?? value.method_id ?? value.id);
                    return {
                        id,
                        name: String(value.name ?? value.label ?? value.method_name ?? "Delivery"),
                        amountMinor: readMinorAmount(value, [
                            "shipping_minor",
                            "shipping_amount_minor",
                            "amount_minor",
                            "price_minor",
                        ]),
                    };
                })
                .filter((option) => Number.isInteger(option.id) && option.id > 0);

            if (!options.length) {
                throw new Error("No delivery option is available for this area.");
            }
            setShippingOptions(options);
            setSelectedMethodId(String(options[0].id));
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : "Unable to load delivery options.");
        } finally {
            setIsLoadingOptions(false);
        }
    };

    const handlePlaceOrder = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!canSubmit || !selectedArea) return;

        setIsSubmitting(true);
        setError(null);
        try {
            await ensureBackendCart();
            if (accountMode === "create" && accountPassword !== passwordConfirmation) {
                throw new Error("Passwords do not match.");
            }
            const customerEmail = formData.email.trim().toLowerCase();
            if (authenticatedEmail !== customerEmail) {
                if (accountMode === "create" && registeredEmail !== customerEmail) {
                    try {
                        await requestJson("/api/register", "POST", {
                            name: formData.name.trim(),
                            email: customerEmail,
                            password: accountPassword,
                            password_confirmation: passwordConfirmation,
                        });
                        setRegisteredEmail(customerEmail);
                    } catch (registrationError) {
                        const message = registrationError instanceof Error
                            ? registrationError.message
                            : "Unable to create your account.";
                        throw new Error(`${message} If you already have an account, choose “Sign in” and use your password.`);
                    }
                }

                await requestJson("/api/login", "POST", {
                    email: customerEmail,
                    password: accountPassword,
                });
                setAuthenticatedEmail(customerEmail);
            }
            if (!isGuestCartMerged) {
                await requestJson("/api/cart/merge", "POST");
                setIsGuestCartMerged(true);
            }

            const orderPayload: JsonRecord = {
                payment_method: "cod",
                city: selectedArea.city,
                country_code: selectedArea.country_code,
                customer_email: customerEmail,
                customer_name: formData.name.trim(),
                customer_phone: formData.phone.trim(),
                line1: formData.address.trim(),
                notes: formData.notes.trim(),
                postal_code: formData.zip,
                recipient_name: formData.name.trim(),
                region: selectedArea.region_code,
                region_code: selectedArea.region_code,
                shipping_method_id: Number(selectedMethodId),
            };
            const fingerprint = JSON.stringify(orderPayload);
            if (idempotencyKey.current?.fingerprint !== fingerprint) {
                idempotencyKey.current = { fingerprint, value: crypto.randomUUID() };
            }
            await requestJson("/api/checkout/place", "POST", {
                ...orderPayload,
                idempotency_key: idempotencyKey.current.value,
            });

            clearCart();
            router.push("/order-success");
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : "Unable to place your order.");
        } finally {
            setIsSubmitting(false);
        }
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
                    <div className="lg:col-span-7">
                        <form onSubmit={handlePlaceOrder} className="space-y-8">
                            <section className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-full bg-[#ce893b]/20 text-[#ce893b] flex items-center justify-center text-sm">1</span>
                                    Contact Information
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className={labelClassName} htmlFor="checkout-email">Email Address</label>
                                        <input id="checkout-email" type="email" name="email" value={formData.email} onChange={handleInputChange} required disabled={Boolean(authenticatedEmail)} autoComplete="email" placeholder="you@example.com" className={fieldClassName} />
                                    </div>
                                    <div>
                                        <label className={labelClassName} htmlFor="checkout-phone">Phone Number</label>
                                        <input id="checkout-phone" type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required autoComplete="tel" placeholder="+880..." className={fieldClassName} />
                                    </div>
                                </div>
                            </section>

                            <section className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-full bg-[#ce893b]/20 text-[#ce893b] flex items-center justify-center text-sm">3</span>
                                    Shipping Address
                                </h2>
                                <div className="space-y-5">
                                    <div>
                                        <label className={labelClassName} htmlFor="checkout-name">Full Name</label>
                                        <input id="checkout-name" type="text" name="name" value={formData.name} onChange={handleInputChange} required autoComplete="name" placeholder="Your full name" className={fieldClassName} />
                                    </div>
                                    <div>
                                        <label className={labelClassName} htmlFor="checkout-address">Street Address</label>
                                        <input id="checkout-address" type="text" name="address" value={formData.address} onChange={handleInputChange} required autoComplete="street-address" placeholder="House, road, and street" className={fieldClassName} />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className={labelClassName} htmlFor="checkout-region">Region</label>
                                            <select id="checkout-region" value={formData.regionCode} onChange={handleRegionChange} required disabled={isLoading || Boolean(error && !areas.length)} className={fieldClassName}>
                                                <option value="">Select region</option>
                                                {regions.map((region) => <option key={region} value={region}>{region}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className={labelClassName} htmlFor="checkout-area">City / Area</label>
                                            <select id="checkout-area" value={formData.area} onChange={handleAreaChange} required disabled={!formData.regionCode || isLoadingOptions} className={fieldClassName}>
                                                <option value="">Select city / area</option>
                                                {availableAreas.map((area) => (
                                                    <option key={`${area.city}-${area.area}`} value={area.area}>
                                                        {area.city}{area.area !== area.city ? ` - ${area.area}` : ""}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div>
                                            <label className={labelClassName} htmlFor="checkout-postal">Postal Code</label>
                                            <input id="checkout-postal" type="text" name="zip" value={formData.zip} onChange={handleInputChange} required autoComplete="postal-code" placeholder="Auto-filled from area" className={fieldClassName} />
                                        </div>
                                        <div>
                                            <label className={labelClassName} htmlFor="checkout-notes">Delivery Notes</label>
                                            <input id="checkout-notes" type="text" name="notes" value={formData.notes} onChange={handleInputChange} placeholder="Optional" className={fieldClassName} />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-full bg-[#ce893b]/20 text-[#ce893b] flex items-center justify-center text-sm">2</span>
                                    Account
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer ${accountMode === "create" ? "border-[#ce893b] bg-[#ce893b]/5" : "border-white/10"}`}>
                                        <input type="radio" name="accountMode" value="create" checked={accountMode === "create"} onChange={() => setAccountMode("create")} className="accent-[#ce893b]" />
                                        <span className="text-white text-sm">Create account</span>
                                    </label>
                                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer ${accountMode === "signin" ? "border-[#ce893b] bg-[#ce893b]/5" : "border-white/10"}`}>
                                        <input type="radio" name="accountMode" value="signin" checked={accountMode === "signin"} onChange={() => setAccountMode("signin")} className="accent-[#ce893b]" />
                                        <span className="text-white text-sm">I have an account</span>
                                    </label>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className={labelClassName} htmlFor="checkout-password">Password</label>
                                        <input
                                            id="checkout-password"
                                            type="password"
                                            value={accountPassword}
                                            onChange={(event) => setAccountPassword(event.target.value)}
                                            required
                                            autoComplete={accountMode === "create" ? "new-password" : "current-password"}
                                            minLength={8}
                                            placeholder={accountMode === "create" ? "At least 8 characters" : "Your account password"}
                                            className={fieldClassName}
                                        />
                                    </div>
                                    {accountMode === "create" && (
                                        <div>
                                            <label className={labelClassName} htmlFor="checkout-password-confirmation">Confirm Password</label>
                                            <input
                                                id="checkout-password-confirmation"
                                                type="password"
                                                value={passwordConfirmation}
                                                onChange={(event) => setPasswordConfirmation(event.target.value)}
                                                required
                                                autoComplete="new-password"
                                                minLength={8}
                                                placeholder="Re-enter password"
                                                className={fieldClassName}
                                            />
                                        </div>
                                    )}
                                </div>
                                <p className="text-xs text-stone-500 mt-4">
                                    {accountMode === "create"
                                        ? "Your account will be created and signed in before your order is placed."
                                        : "Sign in with your password before placing your order."}
                                </p>
                            </section>

                            <section className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-full bg-[#ce893b]/20 text-[#ce893b] flex items-center justify-center text-sm">4</span>
                                    Delivery & Payment
                                </h2>
                                <div className="space-y-4">
                                    {isLoadingOptions && <p className="text-sm text-stone-400">Loading delivery options…</p>}
                                    {shippingOptions.map((option) => (
                                        <label key={option.id} className={`flex items-center justify-between gap-4 p-4 rounded-xl border cursor-pointer transition-all ${selectedMethodId === String(option.id) ? "border-[#ce893b] bg-[#ce893b]/5" : "border-white/10 hover:border-white/20"}`}>
                                            <span className="flex items-center gap-4">
                                                <input type="radio" name="shippingMethod" value={option.id} checked={selectedMethodId === String(option.id)} onChange={() => { setSelectedMethodId(String(option.id)); setQuote(null); }} className="accent-[#ce893b] w-4 h-4" />
                                                <Truck size={20} className="text-[#ce893b]" />
                                                <span className="text-white font-medium text-sm">{option.name}</span>
                                            </span>
                                            {option.amountMinor !== null && <span className="text-white text-sm">{formatMoney(option.amountMinor)}</span>}
                                        </label>
                                    ))}
                                    {!shippingOptions.length && !isLoadingOptions && selectedArea && !error && (
                                        <p className="text-sm text-stone-400">Choose an area to see available delivery options.</p>
                                    )}
                                    <div className="flex items-center gap-4 p-4 rounded-xl border border-[#ce893b] bg-[#ce893b]/5">
                                        <CreditCard size={20} className="text-[#ce893b]" />
                                        <span className="text-white font-medium text-sm">Cash on Delivery</span>
                                    </div>
                                </div>
                            </section>

                            {(error || cartSyncError || quoteError) && (
                                <div role="alert" className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                                    <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-400">{error || cartSyncError || quoteError}</p>
                                </div>
                            )}

                            <button type="submit" disabled={!canSubmit} className="w-full flex items-center justify-center gap-2 bg-[#ce893b] disabled:bg-stone-700 disabled:text-stone-400 text-black font-black uppercase tracking-wider text-base py-4 rounded-xl hover:bg-white transition-colors">
                                {isSubmitting || isQuoting ? <LoaderCircle size={18} className="animate-spin" /> : <Lock size={18} />}
                                {isSubmitting ? "Placing Order…" : isQuoting ? "Calculating Total…" : `Place Order${quote ? ` • ${formatMoney(quote.totalMinor)}` : ""}`}
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8 sticky top-28">
                            <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                                {cartItems.length === 0 ? (
                                    <p className="text-stone-400 text-sm">Your cart is empty. Add some items to checkout.</p>
                                ) : cartItems.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <Image src={item.image} alt={item.name} width={64} height={64} unoptimized className="w-16 h-16 rounded-lg object-cover border border-white/10" />
                                        <div className="flex-1">
                                            <h4 className="text-white font-bold text-sm">{item.name}</h4>
                                            <p className="text-stone-500 text-xs">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-white/10 mt-6 pt-6 space-y-3 text-sm">
                                <div className="flex justify-between text-stone-400">
                                    <span>Subtotal</span>
                                    <span className="text-white">{quote ? formatMoney(quote.subtotalMinor) : "—"}</span>
                                </div>
                                <div className="flex justify-between text-stone-400">
                                    <span>Delivery</span>
                                    <span className="text-white">{quote ? formatMoney(quote.shippingMinor) : "—"}</span>
                                </div>
                                <div className="flex justify-between text-stone-400">
                                    <span>Tax</span>
                                    <span className="text-white">{quote ? formatMoney(quote.taxMinor) : "—"}</span>
                                </div>
                                {Boolean(quote?.discountMinor) && (
                                    <div className="flex justify-between text-stone-400">
                                        <span>Discount</span>
                                        <span className="text-white">−{formatMoney(quote!.discountMinor)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-white/10 mt-6 pt-6 flex justify-between items-center">
                                <span className="text-white font-bold">Total</span>
                                <span className="text-2xl font-black text-[#ce893b]">{quote ? formatMoney(quote.totalMinor) : "—"}</span>
                            </div>

                            <div className="mt-6 space-y-3">
                                <div className="flex items-center gap-2 text-xs text-stone-500">
                                    <ShieldCheck size={14} className="text-[#ce893b]" /> Secure checkout
                                </div>
                                <div className="flex items-center gap-2 text-xs text-stone-500">
                                    {quote ? <CheckCircle2 size={14} className="text-[#ce893b]" /> : <Truck size={14} className="text-[#ce893b]" />}
                                    {quote ? "Totals confirmed by Khazen Cafe" : "Delivery charge is calculated for your area"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
