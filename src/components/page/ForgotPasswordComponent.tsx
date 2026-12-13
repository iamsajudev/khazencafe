"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordComponent() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // এখানে API কল হবে
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
    }, 1500);
  };

  return (
    <div className="w-full">
      {/* ফিরে যাওয়ার বাটন */}
      <Link 
        href="/login" 
        className="inline-flex items-center gap-2 text-stone-400 hover:text-[#ce893b] transition-colors text-sm font-medium mb-8"
      >
        <ArrowLeft size={16} /> Back to Login
      </Link>

      {!isSent ? (
        <>
          {/* হেডার */}
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-2">Forgot Password?</h2>
            <p className="text-stone-400 text-sm leading-relaxed">
              No worries! Enter your email address and we&apos;ll send you a link to reset your password.
            </p>
          </div>

          {/* ফর্ম */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-[#ce893b] hover:bg-white text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl transition-all duration-300 disabled:opacity-70"
            >
              {isLoading ? "Sending Link..." : "Send Reset Link"}
              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>
        </>
      ) : (
        /* সফলভাবে ইমেইল পাঠানোর পরের স্টেট */
        <div className="text-center lg:text-left bg-[#121212] border border-white/10 rounded-2xl p-8">
          <div className="w-16 h-16 rounded-full bg-[#ce893b]/10 flex items-center justify-center mx-auto lg:mx-0 mb-6">
            <CheckCircle2 size={32} className="text-[#ce893b]" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Check your email</h2>
          <p className="text-stone-400 text-sm leading-relaxed mb-6">
            We have sent a password reset link to <br />
            <span className="text-white font-medium">{email}</span>
          </p>
          <p className="text-xs text-stone-500 mb-6">
            Didn&apos;t receive the email? Check your spam folder or{" "}
            <button 
              onClick={() => setIsSent(false)} 
              className="text-[#ce893b] hover:underline font-medium"
            >
              try another email address
            </button>.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center w-full gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold uppercase tracking-wider text-sm py-4 rounded-xl transition-all duration-300"
          >
            Return to Login
          </Link>
        </div>
      )}
    </div>
  );
}