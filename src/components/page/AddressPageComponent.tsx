"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Trash2, Edit, CheckCircle2, AlertCircle, X } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { apiFetch } from "@/lib/api";

interface Address {
    id: number;
    name: string;
    phone: string;
    address_line_1: string;
    city: string;
    state: string;
    postal_code: string;
    country_code: string;
    is_default: boolean;
}

export default function AddressPageComponent() {
    const router = useRouter();
    const { isAuthenticated } = useAuthStore();

    const [addresses, setAddresses] = useState<Address[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);

    // ফর্ম স্টেট
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address_line_1: "",
        city: "",
        state: "",
        postal_code: "",
        country_code: "BD",
    });

    // ইউজার লগইন না থাকলে রিডাইরেক্ট
    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }
        fetchAddresses();
    }, [isAuthenticated, router]);

    // fetchAddresses ফাংশনে
    const fetchAddresses = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/addresses');
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed');
            setAddresses(data.data || data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    // ফর্ম সাবমিট (নতুন বা এডিট)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            if (editingAddress) {
                // এডিট
                await apiFetch(`/account/addresses/${editingAddress.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(formData),
                });
            } else {
                // নতুন যোগ
                await apiFetch('/account/addresses', {
                    method: 'POST',
                    body: JSON.stringify(formData),
                });
            }

            setIsFormOpen(false);
            setEditingAddress(null);
            setFormData({ name: "", phone: "", address_line_1: "", city: "", state: "", postal_code: "", country_code: "BD" });
            fetchAddresses(); // রিফ্রেশ লিস্ট
        } catch (err: any) {
            setError(err.message || "Failed to save address.");
        }
    };

    // ডিলিট করা
    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this address?")) return;
        try {
            await apiFetch(`/account/addresses/${id}`, { method: 'DELETE' });
            fetchAddresses();
        } catch (err: any) {
            setError(err.message || "Failed to delete address.");
        }
    };

    // এডিট ফর্ম ওপেন করা
    const handleEdit = (address: Address) => {
        setEditingAddress(address);
        setFormData({
            name: address.name,
            phone: address.phone,
            address_line_1: address.address_line_1,
            city: address.city,
            state: address.state,
            postal_code: address.postal_code,
            country_code: address.country_code,
        });
        setIsFormOpen(true);
    };

    if (!isAuthenticated) return null;

    return (
        <div className="bg-[#121212] border border-white/5 rounded-3xl p-6 md:p-8">
            {/* হেডার */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-black text-white mb-1">My Addresses</h1>
                    <p className="text-stone-400 text-sm">Manage your shipping addresses.</p>
                </div>
                <button
                    onClick={() => { setIsFormOpen(true); setEditingAddress(null); setFormData({ name: "", phone: "", address_line_1: "", city: "", state: "", postal_code: "", country_code: "BD" }); }}
                    className="flex items-center gap-2 bg-[#ce893b] hover:bg-white text-black font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors"
                >
                    <Plus size={16} /> Add New
                </button>
            </div>

            {/* এরর মেসেজ */}
            {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                    <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-400">{error}</p>
                </div>
            )}

            {/* অ্যাড্রেস লিস্ট */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin mx-auto"></div>
                </div>
            ) : addresses.length === 0 ? (
                <div className="text-center py-16 bg-[#0a0a0a] border border-white/5 rounded-2xl">
                    <MapPin size={48} className="text-stone-600 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-white mb-2">No addresses found</h3>
                    <p className="text-stone-400 text-sm mb-6">You haven't added any shipping addresses yet.</p>
                    <button onClick={() => setIsFormOpen(true)} className="text-[#ce893b] hover:underline text-sm font-bold">
                        + Add your first address
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((address) => (
                        <div key={address.id} className="relative bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 group hover:border-[#ce893b]/50 transition-colors">
                            {address.is_default && (
                                <span className="absolute top-4 right-4 text-[10px] font-bold text-[#ce893b] bg-[#ce893b]/10 px-2 py-1 rounded-full flex items-center gap-1">
                                    <CheckCircle2 size={10} /> Default
                                </span>
                            )}
                            <h4 className="text-white font-bold mb-1">{address.name}</h4>
                            <p className="text-stone-400 text-sm mb-3">{address.phone}</p>
                            <p className="text-stone-300 text-sm leading-relaxed">
                                {address.address_line_1},<br />
                                {address.city}, {address.state} - {address.postal_code}
                            </p>
                            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/10">
                                <button onClick={() => handleEdit(address)} className="flex items-center gap-1.5 text-xs font-bold text-stone-400 hover:text-[#ce893b] transition-colors">
                                    <Edit size={14} /> Edit
                                </button>
                                <button onClick={() => handleDelete(address.id)} className="flex items-center gap-1.5 text-xs font-bold text-stone-400 hover:text-red-400 transition-colors">
                                    <Trash2 size={14} /> Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* মডাল ফর্ম */}
            {isFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#121212] border border-white/10 rounded-3xl w-full max-w-lg p-6 md:p-8 relative">
                        <button onClick={() => setIsFormOpen(false)} className="absolute top-4 right-4 text-stone-500 hover:text-white">
                            <X size={20} />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-6">
                            {editingAddress ? "Edit Address" : "Add New Address"}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Full Name</label>
                                    <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b]" />
                                </div>
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Phone</label>
                                    <input type="text" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b]" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Address Line 1</label>
                                <input type="text" required value={formData.address_line_1} onChange={(e) => setFormData({ ...formData, address_line_1: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b]" />
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">City</label>
                                    <input type="text" required value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b]" />
                                </div>
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">State</label>
                                    <input type="text" required value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b]" />
                                </div>
                                <div>
                                    <label className="text-xs text-stone-500 uppercase tracking-wider mb-2 block">Postal Code</label>
                                    <input type="text" required value={formData.postal_code} onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b]" />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-[#ce893b] hover:bg-white text-black font-bold uppercase tracking-wider text-sm py-3.5 rounded-xl transition-colors mt-2">
                                {editingAddress ? "Update Address" : "Save Address"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}