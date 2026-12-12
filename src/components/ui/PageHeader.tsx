import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    breadcrumbs: BreadcrumbItem[];
    bgImage?: string; // নতুন প্রপ্স: ব্যাকগ্রাউন্ড ইমেজের জন্য
}

export default function PageHeader({
    title,
    subtitle,
    breadcrumbs,
    bgImage = "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1920&auto=format&fit=crop" // ডিফল্ট ইমেজ
}: PageHeaderProps) {
    return (
        <div className="relative w-full bg-[#121212] border-b border-white/10 pt-32 pb-24 px-4 md:px-8 overflow-hidden">

            {/* ব্যাকগ্রাউন্ড ইমেজ এবং ওভারলে */}
            <div className="absolute inset-0 z-0">
                <img
                    src={bgImage}
                    alt="Header Background"
                    className="w-full h-full object-cover opacity-30"
                />
                {/* ডার্ক গ্রেডিয়েন্ট (নিচ থেকে উপরে কালো হবে, যাতে টেক্সট পড়া যায়) */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-[#0a0a0a]/40" />
            </div>

            {/* গোল্ডেন গ্লো */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#c8a951]/10 blur-[100px] rounded-full pointer-events-none z-0" />

            <div className="relative max-w-[1300px] mx-auto z-10 py-20">
                {/* ব্রেডক্রাম্ব */}
                <nav className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400 mb-6">
                    {breadcrumbs.map((crumb, index) => (
                        <div key={index} className="flex items-center gap-2">
                            {index > 0 && <ChevronRight size={14} className="text-stone-600" />}
                            {crumb.href ? (
                                <Link href={crumb.href} className="hover:text-[#c8a951] transition-colors">
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className="text-[#c8a951]">{crumb.label}</span>
                            )}
                        </div>
                    ))}
                </nav>

                {/* টাইটেল */}
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-lg">
                    {title}
                </h1>

                {/* সাবটাইটেল */}
                {subtitle && (
                    <p className="text-stone-300 text-sm md:text-base mt-4 max-w-2xl leading-relaxed drop-shadow-md">
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}