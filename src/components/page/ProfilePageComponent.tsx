"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Save,
    AlertCircle,
    CheckCircle2,
    ShieldCheck,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export default function ProfilePageComponent() {
    const router = useRouter();
    const { user, isAuthenticated, updateUser } = useAuthStore();

    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState(() => ({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        address: "",
    }));

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }

        let isCurrent = true;
        const loadProfile = async () => {
            try {
                const response = await fetch("/api/account/profile", {
                    cache: "no-store",
                });
                const payload = await response.json();
                if (!response.ok) {
                    throw new Error(payload.message || "Failed to load profile.");
                }

                const profile = payload?.data || payload?.user || payload;
                if (typeof profile !== "object" || profile === null || !isCurrent) return;

                const cachedUser = useAuthStore.getState().user;
                const nextUser = {
                    id: Number(profile.id ?? cachedUser?.id ?? 0),
                    name: String(profile.name ?? cachedUser?.name ?? ""),
                    email: String(profile.email ?? cachedUser?.email ?? ""),
                    phone: String(profile.phone ?? cachedUser?.phone ?? ""),
                };
                updateUser(nextUser);
                setFormData({
                    name: nextUser.name,
                    email: nextUser.email,
                    phone: nextUser.phone,
                    address: String(profile.address ?? profile.address_line_1 ?? ""),
                });
            } catch (err: unknown) {
                if (isCurrent) {
                    setError(err instanceof Error ? err.message : "Failed to load profile.");
                }
            }
        };

        void loadProfile();
        return () => {
            isCurrent = false;
        };
    }, [isAuthenticated, router, updateUser]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setIsSuccess(false);

        try {
            const response = await fetch("/api/account/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const payload = await response.json();
            if (!response.ok) {
                throw new Error(payload.message || "Failed to update profile.");
            }
            const updatedUser = payload?.data || payload?.user || payload;
            updateUser(updatedUser);

            setIsSuccess(true);
            setTimeout(() => setIsSuccess(false), 3000);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to update profile.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isAuthenticated) return null;

    const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

    return (
        <div className="bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white transition-colors duration-300">
            <div className="max-w-[1000px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* বাম দিক: ইউজার ইনফো কার্ড */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-3xl p-8 text-center sticky top-28 shadow-xs dark:shadow-none transition-colors duration-300">
                            <div className="w-24 h-24 rounded-full bg-[#ce893b]/15 dark:bg-[#ce893b]/20 border-2 border-[#ce893b]/40 flex items-center justify-center mx-auto mb-6">
                                <span className="text-4xl font-black text-[#b87328] dark:text-[#ce893b]">
                                    {initial}
                                </span>
                            </div>
                            <h2 className="text-xl font-bold text-stone-900 dark:text-white mb-1">
                                {user?.name || "Member"}
                            </h2>
                            <p className="text-stone-500 dark:text-stone-400 text-sm mb-6 break-all">
                                {user?.email}
                            </p>

                            <div className="border-t border-stone-200 dark:border-white/10 pt-6">
                                <div className="flex items-center gap-2.5 text-sm text-stone-600 dark:text-stone-400 justify-center">
                                    <ShieldCheck
                                        size={16}
                                        className="text-[#b87328] dark:text-[#ce893b] shrink-0"
                                    />
                                    <span>Verified Account</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ডান দিক: এডিট ফর্ম */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-3xl p-6 md:p-8 shadow-xs dark:shadow-none transition-colors duration-300">
                            <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-6">
                                Edit Information
                            </h3>

                            {error && (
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

                            {isSuccess && (
                                <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3">
                                    <CheckCircle2
                                        size={18}
                                        className="text-green-700 dark:text-green-400 shrink-0 mt-0.5"
                                    />
                                    <p className="text-sm text-green-700 dark:text-green-400">
                                        Profile updated successfully!
                                    </p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* নাম */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <User
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                                            />
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                            />
                                        </div>
                                    </div>

                                    {/* ইমেইল */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-600"
                                            />
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                disabled
                                                className="w-full bg-stone-100 dark:bg-white/[0.03] border border-stone-200 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-stone-500 text-sm cursor-not-allowed"
                                            />
                                        </div>
                                        <p className="text-xs text-stone-500 dark:text-stone-600 mt-1">
                                            Email cannot be changed.
                                        </p>
                                    </div>

                                    {/* ফোন */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                            Phone Number
                                        </label>
                                        <div className="relative">
                                            <Phone
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                                            />
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                                placeholder="+1 (555) 000-0000"
                                                className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                            />
                                        </div>
                                    </div>

                                    {/* ঠিকানা */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">
                                            Address
                                        </label>
                                        <div className="relative">
                                            <MapPin
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                                            />
                                            <input
                                                type="text"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleInputChange}
                                                placeholder="123 Coffee Street, NY"
                                                className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-stone-200 dark:border-white/10">
                                    <button
                                        type="submit"
                                        data-no-loader
                                        disabled={isLoading}
                                        className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black font-bold uppercase tracking-wider text-sm px-8 py-3.5 rounded-xl transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {isLoading ? (
                                            "Saving..."
                                        ) : (
                                            <>
                                                <Save size={18} /> Save Changes
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}