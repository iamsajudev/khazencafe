"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";

export default function AuthHydration({ children }: { children: React.ReactNode }) {
    const [isHydrated, setIsHydrated] = useState(false);
    const { user } = useAuthStore();

    useEffect(() => {
        // Zustand যখন LocalStorage থেকে ডাটা লোড করবে, তখন useEffect রান হবে
        queueMicrotask(() => setIsHydrated(true));
    }, []);

    // হাইড্রেশন শেষ না হলে কিছুই দেখাবে না (বা একটি লোডার দেখাতে পারেন)
    if (!isHydrated) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return <>{children}</>;
}