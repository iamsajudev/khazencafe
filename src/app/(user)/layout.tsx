// src/app/(user)/layout.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User, Package, MapPin, Heart, LogOut, LayoutDashboard } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import Navbar from "@/components/Navbar"; // হেডার ইমপোর্ট
import Footer from "@/components/Footer"; // ফুটার ইমপোর্ট
import PageHeader from "@/components/ui/PageHeader";
import AuthHydration from "@/components/AuthHydration";

const SIDEBAR_LINKS = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard }, // নতুন
    { name: "My Profile", href: "/profile", icon: User },
    { name: "My Orders", href: "/orders", icon: Package },
    { name: "My Addresses", href: "/addresses", icon: MapPin },
    { name: "Wishlist", href: "/wishlist", icon: Heart },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <>
            <AuthHydration>
                {/* হেডার যুক্ত করা হলো */}
                <Navbar />
                <PageHeader
                    title="User Dashboard"
                    subtitle="Manage your account and preferences."
                    breadcrumbs={[{ label: "Home", href: "/" }, { label: "Dashboard" }]}
                    bgImage="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1920&auto=format&fit=crop"
                />
                {/* Navbar fixed হওয়ায় উপরে প্যাডিং দেওয়া হলো */}
                <div className="min-h-screen bg-[#0a0a0a] pt-32 pb-24 px-4 md:px-8">
                    <div className="max-w-[1300px] mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">

                        {/* সাইডবার */}
                        <aside className="lg:col-span-1">
                            <div className="bg-[#121212] border border-white/5 rounded-3xl p-4 sticky top-28">
                                <div className="space-y-1">
                                    {SIDEBAR_LINKS.map((link) => {
                                        const Icon = link.icon;
                                        const isActive = pathname === link.href;
                                        return (
                                            <Link
                                                key={link.href}
                                                href={link.href}
                                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive
                                                    ? "bg-[#c8a951] text-black"
                                                    : "text-stone-400 hover:text-white hover:bg-white/5"
                                                    }`}
                                            >
                                                <Icon size={18} />
                                                {link.name}
                                            </Link>
                                        );
                                    })}
                                </div>

                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                                    >
                                        <LogOut size={18} />
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </aside>

                        {/* মেইন কন্টেন্ট */}
                        <main className="lg:col-span-3">
                            {children}
                        </main>
                    </div>
                </div>

                {/* ফুটার যুক্ত করা হলো */}
                <Footer />
            </AuthHydration>
        </>
    );
}