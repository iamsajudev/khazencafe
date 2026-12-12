import Link from "next/link";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex bg-[#0a0a0a]">
            {/* বাম দিক: ইমেজ (ডেস্কটপে) */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1920&auto=format&fit=crop"
                    alt="Cafe Interior"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

                {/* ইমেজের ওপর লোগো ও টেক্সট */}
                <div className="relative z-10 p-12 flex flex-col justify-between h-full">
                    <Link href="/" className="flex items-center gap-2 group w-max">
                        <div className="text-2xl font-black text-white flex items-center tracking-tight">
                            <span className="text-[#c8a951] mr-1 group-hover:rotate-12 transition-transform duration-300">✧</span>
                            Khazen Cafe<span className="text-[#c8a951]">.</span>
                        </div>
                    </Link>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
                            Start your <br /> coffee journey <br /> with us.
                        </h1>
                        <p className="text-stone-300 text-sm max-w-sm">
                            Join our community of coffee lovers and get exclusive access to new blends and pastries.
                        </p>
                    </div>
                </div>
            </div>

            {/* ডান দিক: ফর্ম কন্টেন্ট */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
                {/* মোবাইলের জন্য গোল্ডেন গ্লো */}
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#c8a951]/10 blur-[100px] rounded-full pointer-events-none" />

                <div className="w-full max-w-md relative z-10">
                    {children}
                </div>
            </div>
        </div>
    );
}