import VerifyEmailComponent from "@/components/page/VerifyEmailComponent";
import { Suspense } from "react";


export default function VerifyEmailPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin" />
                </div>
            }
        >
            <VerifyEmailComponent />
        </Suspense>
    );
}