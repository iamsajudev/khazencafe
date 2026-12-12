"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, MapPin, Save, AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useAuthStore } from "@/store/useAuthStore";
import { apiFetch } from "@/lib/api";

export default function ProfilePageComponent() {
    const router = useRouter();
    const { user, isAuthenticated, updateUser } = useAuthStore();

    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState("");

    // ফর্ম স্টেট
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
    });

    // ইউজার লগইন না থাকলে লগইন পেজে পাঠান
    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
        } else if (user) {
            setFormData({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
                address: "", // আপনার API-তে ঠিকানা থাকলে সেটি এখানে বসান
            });
        }
    }, [isAuthenticated, user, router]);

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
            // আপনার API ডকুমেন্ট অনুযায়ী প্রোফাইল আপডেট এন্ডপয়েন্ট
            const response = await apiFetch('/auth/me', {
                method: 'PUT',
                body: JSON.stringify(formData),
            });

            // স্টোর আপডেট করুন (রেসপন্স অনুযায়ী ডাটা নিন)
            const updatedUser = response.data || response;
            updateUser(updatedUser);

            setIsSuccess(true);
            setTimeout(() => setIsSuccess(false), 3000);

        } catch (err: any) {
            setError(err.message || "Failed to update profile.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isAuthenticated) return null; // রিডাইরেক্ট হওয়ার আগ পর্যন্ত কিছু দেখাবে না

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-24">

            <div className="max-w-[1000px] mx-auto px-4 md:px-8 ">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* বাম দিক: ইউজার ইনফো কার্ড */}
                    <div className="lg:col-span-1">
                        <div className="bg-[#121212] border border-white/5 rounded-3xl p-8 text-center sticky top-28">
                            <div className="w-24 h-24 rounded-full bg-[#c8a951]/20 border-2 border-[#c8a951]/30 flex items-center justify-center mx-auto mb-6">
                                <span className="text-4xl font-black text-[#c8a951]">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <h2 className="text-xl font-bold text-white mb-1">{user?.name}</h2>
                            <p className="text-stone-500 text-sm mb-6">{user?.email}</p>

                            <div className="border-t border-white/10 pt-6">
                                <div className="flex items-center gap-3 text-sm text-stone-400 justify-center">
                                    <ShieldCheck size={16} className="text-[#c8a951]" /> Verified Account
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ডান দিক: এডিট ফর্ম */}
                    <div className="lg:col-span-2">
                        <div className="bg-[#121212] border border-white/5 rounded-3xl p-6 md:p-8">
                            <h3 className="text-xl font-bold text-white mb-6">Edit Information</h3>

                            {/* এরর মেসেজ */}
                            {error && (
                                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                                    <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-400">{error}</p>
                                </div>
                            )}

                            {/* সাকসেস মেসেজ */}
                            {isSuccess && (
                                <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3">
                                    <CheckCircle2 size={18} className="text-green-400 shrink-0 mt-0.5" />
                                    <p className="text-sm text-green-400">Profile updated successfully!</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* নাম */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Full Name</label>
                                        <div className="relative">
                                            <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#c8a951] transition-colors"
                                            />
                                        </div>
                                    </div>

                                    {/* ইমেইল (সাধারণত এডিট করা যায় না) */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Email Address</label>
                                        <div className="relative">
                                            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                disabled
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-stone-500 text-sm cursor-not-allowed"
                                            />
                                        </div>
                                        <p className="text-xs text-stone-600 mt-1">Email cannot be changed.</p>
                                    </div>

                                    {/* ফোন */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Phone Number</label>
                                        <div className="relative">
                                            <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                                placeholder="+1 (555) 000-0000"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#c8a951] transition-colors"
                                            />
                                        </div>
                                    </div>

                                    {/* ঠিকানা */}
                                    <div>
                                        <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Address</label>
                                        <div className="relative">
                                            <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                            <input
                                                type="text"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleInputChange}
                                                placeholder="123 Coffee Street, NY"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#c8a951] transition-colors"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-white/10">
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full md:w-auto flex items-center justify-center gap-2 bg-[#c8a951] hover:bg-white text-black font-bold uppercase tracking-wider text-sm px-8 py-3.5 rounded-xl transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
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