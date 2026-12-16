"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
    MapPin,
    Plus,
    Trash2,
    Edit,
    CheckCircle2,
    AlertCircle,
    X,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

interface Address {
    id: number | string;
    name: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country_code: string;
    is_default: boolean;
}

const EMPTY_FORM = {
    name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postal_code: "",
    country_code: "IN",
    is_default: true,
};

const ADDRESS_API_BASE = "https://admin.khazencafe.com/api/v1/account/addresses";

function getAuthToken(authState: unknown): string | null {
    const state = typeof authState === "object" && authState !== null
        ? authState as Record<string, unknown>
        : null;
    const user = typeof state?.user === "object" && state.user !== null
        ? state.user as Record<string, unknown>
        : null;
    const storeToken =
        state?.token ||
        state?.accessToken ||
        user?.token ||
        null;
    if (storeToken && typeof storeToken === "string") {
        return storeToken.replace(/^Bearer\s+/i, "").trim();
    }

    if (typeof window !== "undefined") {
        for (const key of ["token", "auth_token", "access_token", "khazen_token"]) {
            const val = window.localStorage.getItem(key);
            if (val && val.trim()) {
                return val.replace(/^Bearer\s+/i, "").trim();
            }
        }
    }
    return null;
}

function parseJsonSafely(text: string): unknown {
    const trimmed = text.trim();
    if (!trimmed || trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
        throw new Error("Server returned an unexpected HTML response instead of JSON.");
    }
    try {
        return JSON.parse(trimmed);
    } catch {
        throw new Error("Invalid JSON response from address API.");
    }
}

function extractApiErrorMessage(json: unknown, status: number): string {
    const record = typeof json === "object" && json !== null
        ? json as Record<string, unknown>
        : null;
    if (record?.errors && typeof record.errors === "object") {
        const messages = Object.values(record.errors as Record<string, unknown>)
            .flat()
            .map((m) => String(m).trim())
            .filter(Boolean);
        if (messages.length > 0) {
            return messages.join(" • ");
        }
    }
    if (record?.message) {
        return String(record.message);
    }
    return `Request failed with status ${status}`;
}

function buildAddressPayload(formData: typeof EMPTY_FORM) {
    const country = formData.country_code.trim().toUpperCase() || "IN";
    const line1Val = formData.line1.trim();
    const line2Val = formData.line2.trim();

    return {
        name: formData.name.trim(),
        full_name: formData.name.trim(),
        recipient_name: formData.name.trim(),
        phone: formData.phone.trim(),
        line1: line1Val,
        line2: line2Val || null,
        address_line_1: line1Val,
        address: line1Val,
        city: formData.city.trim(),
        state: formData.state.trim(),
        postal_code: formData.postal_code.trim(),
        zip: formData.postal_code.trim(),
        country_code: country,
        country,
        is_default: Boolean(formData.is_default),
    };
}

async function callAddressApi(
    pathSuffix: string,
    options: RequestInit = {},
    token?: string | null
): Promise<unknown> {
    const url = `${ADDRESS_API_BASE}${pathSuffix}`;
    const headers: Record<string, string> = {
        Accept: "application/json",
        ...(options.headers as Record<string, string> | undefined),
    };

    if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, {
        ...options,
        headers,
        cache: "no-store",
    });

    const rawText = await res.text();
    const json = parseJsonSafely(rawText);

    if (!res.ok) {
        throw new Error(extractApiErrorMessage(json, res.status));
    }

    return json;
}

function normalizeAddressItem(item: unknown, idx: number): Address {
    const record = typeof item === "object" && item !== null
        ? item as Record<string, unknown>
        : {};
    return {
        id: (record.id as number | string | undefined) ?? idx,
        name: String(
            record.name || record.full_name || record.recipient_name || ""
        ).trim(),
        phone: String(record.phone || "").trim(),
        line1: String(
            record.line1 || record.address_line_1 || record.address || ""
        ).trim(),
        line2: record.line2 ? String(record.line2).trim() : "",
        city: String(record.city || "").trim(),
        state: String(record.state || "").trim(),
        postal_code: String(record.postal_code || record.zip || "").trim(),
        country_code: String(
            record.country_code || record.country || "IN"
        ).trim(),
        is_default: Boolean(
            record.is_default === true ||
                record.is_default === 1 ||
                record.is_default === "1"
        ),
    };
}

function extractAddressList(json: unknown): Address[] {
    const record = typeof json === "object" && json !== null
        ? json as Record<string, unknown>
        : null;
    const data = typeof record?.data === "object" && record.data !== null
        ? record.data as Record<string, unknown>
        : null;
    const rawList: unknown[] = Array.isArray(json)
        ? json
        : Array.isArray(record?.data)
          ? record.data
          : Array.isArray(record?.addresses)
            ? record.addresses
            : Array.isArray(data?.addresses)
              ? data.addresses
              : [];

    return rawList.map((item, idx) => normalizeAddressItem(item, idx));
}

export default function AddressPageComponent() {
    const router = useRouter();
    const authStore = useAuthStore();
    const { isAuthenticated } = authStore;

    const [addresses, setAddresses] = useState<Address[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    const [formData, setFormData] = useState(EMPTY_FORM);

    const token = getAuthToken(authStore);

    const fetchAddresses = useCallback(async () => {
        setIsLoading(true);
        setError("");

        try {
            const json = await callAddressApi("", { method: "GET" }, token);
            setAddresses(extractAddressList(json));
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load addresses.");
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }
        void Promise.resolve().then(fetchAddresses);
    }, [isAuthenticated, router, fetchAddresses]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsSaving(true);

        const payload = buildAddressPayload(formData);

        try {
            if (editingAddress) {
                await callAddressApi(
                    `/${encodeURIComponent(String(editingAddress.id))}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(payload),
                    },
                    token
                );
            } else {
                await callAddressApi(
                    "",
                    {
                        method: "POST",
                        body: JSON.stringify(payload),
                    },
                    token
                );
            }

            setIsFormOpen(false);
            setEditingAddress(null);
            setFormData(EMPTY_FORM);
            await fetchAddresses();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to save address.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: number | string) => {
        if (!confirm("Are you sure you want to delete this address?")) return;
        setError("");
        try {
            await callAddressApi(
                `/${encodeURIComponent(String(id))}`,
                { method: "DELETE" },
                token
            );
            await fetchAddresses();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to delete address.");
        }
    };

    const handleEdit = (address: Address) => {
        setError("");
        setEditingAddress(address);
        setFormData({
            name: address.name || "",
            phone: address.phone || "",
            line1: address.line1 || "",
            line2: address.line2 || "",
            city: address.city || "",
            state: address.state || "",
            postal_code: address.postal_code || "",
            country_code: address.country_code || "IN",
            is_default: Boolean(address.is_default),
        });
        setIsFormOpen(true);
    };

    const openAddForm = () => {
        setError("");
        setEditingAddress(null);
        setFormData(EMPTY_FORM);
        setIsFormOpen(true);
    };

    if (!isAuthenticated) return null;

    return (
        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-3xl p-6 md:p-8 text-stone-900 dark:text-white shadow-xs dark:shadow-none transition-colors duration-300">
            {/* হেডার */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-black text-stone-900 dark:text-white mb-1">
                        My Addresses
                    </h1>
                    <p className="text-stone-600 dark:text-stone-400 text-sm">
                        Manage your shipping addresses.
                    </p>
                </div>
                <button
                    type="button"
                    data-no-loader
                    onClick={openAddForm}
                    className="flex items-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                    <Plus size={16} /> Add New
                </button>
            </div>

            {/* পেজ লেভেল এরর মেসেজ */}
            {error && !isFormOpen && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                    <AlertCircle
                        size={18}
                        className="text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                    />
                    <p className="text-sm text-red-600 dark:text-red-400">
                        {error}
                    </p>
                </div>
            )}

            {/* অ্যাড্রেস লিস্ট */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
            ) : addresses.length === 0 ? (
                <div className="text-center py-16 bg-[#faf8f5] dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/5 rounded-2xl px-4">
                    <MapPin
                        size={48}
                        className="text-stone-400 dark:text-stone-600 mx-auto mb-4"
                    />
                    <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-2">
                        No addresses found
                    </h3>
                    <p className="text-stone-600 dark:text-stone-400 text-sm mb-6">
                        You haven&apos;t added any shipping addresses yet.
                    </p>
                    <button
                        type="button"
                        data-no-loader
                        onClick={openAddForm}
                        className="text-[#b87328] dark:text-[#ce893b] hover:underline text-sm font-bold cursor-pointer"
                    >
                        + Add your first address
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((address) => (
                        <div
                            key={address.id}
                            className="relative bg-[#faf8f5] dark:bg-[#0a0a0a] border border-stone-200 dark:border-white/10 rounded-2xl p-6 group hover:border-[#ce893b]/60 transition-colors"
                        >
                            {address.is_default && (
                                <span className="absolute top-4 right-4 text-[10px] font-bold text-[#b87328] dark:text-[#ce893b] bg-[#ce893b]/15 px-2.5 py-1 rounded-full flex items-center gap-1">
                                    <CheckCircle2 size={10} /> Default
                                </span>
                            )}
                            <h4 className="text-stone-900 dark:text-white font-bold mb-1">
                                {address.name}
                            </h4>
                            <p className="text-stone-600 dark:text-stone-400 text-sm mb-3">
                                {address.phone}
                            </p>
                            <p className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed">
                                {address.line1}
                                {address.line2 ? `, ${address.line2}` : ""},<br />
                                {address.city}, {address.state} -{" "}
                                {address.postal_code}
                                {address.country_code
                                    ? ` (${address.country_code})`
                                    : ""}
                            </p>
                            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-stone-200 dark:border-white/10">
                                <button
                                    type="button"
                                    data-no-loader
                                    onClick={() => handleEdit(address)}
                                    className="flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-400 hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors cursor-pointer"
                                >
                                    <Edit size={14} /> Edit
                                </button>
                                <button
                                    type="button"
                                    data-no-loader
                                    onClick={() => handleDelete(address.id)}
                                    className="flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                                >
                                    <Trash2 size={14} /> Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* মডাল ফর্ম */}
            {isFormOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-3xl w-full max-w-lg p-6 md:p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
                        <button
                            type="button"
                            data-no-loader
                            onClick={() => {
                                setIsFormOpen(false);
                                setError("");
                            }}
                            aria-label="Close address form"
                            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#faf8f5] dark:bg-white/5 flex items-center justify-center text-stone-500 hover:text-stone-950 dark:hover:text-white transition-colors cursor-pointer"
                        >
                            <X size={18} />
                        </button>
                        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-6">
                            {editingAddress ? "Edit Address" : "Add New Address"}
                        </h3>

                        {error && (
                            <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2.5">
                                <AlertCircle
                                    size={17}
                                    className="text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                                />
                                <p className="text-xs text-red-600 dark:text-red-400 leading-relaxed">
                                    {error}
                                </p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                name: e.target.value,
                                            })
                                        }
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        Phone
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.phone}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                phone: e.target.value,
                                            })
                                        }
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                    Address Line 1
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.line1}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            line1: e.target.value,
                                        })
                                    }
                                    className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                    Address Line 2 (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={formData.line2}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            line2: e.target.value,
                                        })
                                    }
                                    className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.city}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                city: e.target.value,
                                            })
                                        }
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        State
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.state}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                state: e.target.value,
                                            })
                                        }
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        Postal Code
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.postal_code}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                postal_code: e.target.value,
                                            })
                                        }
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                        Country Code
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={3}
                                        value={formData.country_code}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                country_code: e.target.value,
                                            })
                                        }
                                        placeholder="IN / BD / US"
                                        className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 px-4 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                    />
                                </div>
                                <label className="flex items-center gap-2.5 text-xs font-medium text-stone-700 dark:text-stone-300 pt-5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_default}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                is_default: e.target.checked,
                                            })
                                        }
                                        className="w-4 h-4 accent-[#ce893b] rounded"
                                    />
                                    Set as default address
                                </label>
                            </div>
                            <button
                                type="submit"
                                data-no-loader
                                disabled={isSaving}
                                className="w-full bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black disabled:opacity-60 text-black font-bold uppercase tracking-wider text-sm py-3.5 rounded-xl transition-colors mt-2 cursor-pointer"
                            >
                                {isSaving
                                    ? "Saving..."
                                    : editingAddress
                                      ? "Update Address"
                                      : "Save Address"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}