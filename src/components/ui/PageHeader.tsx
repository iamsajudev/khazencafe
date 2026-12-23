import Link from "next/link";
import { ChevronRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    breadcrumbs: BreadcrumbItem[];
    bgImage?: string;
}

export default function PageHeader({
    title,
    subtitle,
    breadcrumbs,
    bgImage = "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1920&auto=format&fit=crop",
}: PageHeaderProps) {
    return (
        <div className="relative w-full bg-[#faf8f5] dark:bg-[#121212] border-b border-stone-200/80 dark:border-white/10 pt-32 pb-24 px-4 md:px-8 overflow-hidden transition-colors duration-300">
            {/* ব্যাকগ্রাউন্ড ইমেজ এবং ওভারলে */}
            <div className="absolute inset-0 z-0">
                <OptimizedImage
                    fill
                    sizes="100vw"
                    src={bgImage}
                    alt="Header Background"
                    className="w-full h-full object-cover opacity-20 dark:opacity-30 transition-opacity duration-300"
                />
                {/* লাইট ও ডার্ক গ্রেডিয়েন্ট */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f5] via-[#faf8f5]/85 to-[#faf8f5]/45 dark:from-[#0a0a0a] dark:via-[#0a0a0a]/80 dark:to-[#0a0a0a]/40 transition-colors duration-300" />
            </div>

            {/* গোল্ডেন গ্লো */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#ce893b]/15 dark:bg-[#ce893b]/10 blur-[100px] rounded-full pointer-events-none z-0" />

            <div className="relative max-w-[1300px] mx-auto z-10 py-20">
                {/* ব্রেডক্রাম্ব */}
                <nav
                    aria-label="Breadcrumb"
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-600 dark:text-stone-400 mb-6"
                >
                    {breadcrumbs.map((crumb, index) => (
                        <div key={index} className="flex items-center gap-2">
                            {index > 0 && (
                                <ChevronRight
                                    size={14}
                                    className="text-stone-400 dark:text-stone-600"
                                />
                            )}
                            {crumb.href ? (
                                <Link
                                    href={crumb.href}
                                    className="hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors"
                                >
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className="text-[#b87328] dark:text-[#ce893b]">
                                    {crumb.label}
                                </span>
                            )}
                        </div>
                    ))}
                </nav>

                {/* টাইটেল */}
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-stone-900 dark:text-white tracking-tight drop-shadow-sm dark:drop-shadow-lg">
                    {title}
                </h1>

                {/* সাবটাইটেল */}
                {subtitle && (
                    <p className="text-stone-700 dark:text-stone-300 text-sm md:text-base mt-4 max-w-2xl leading-relaxed">
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}