"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const RESET_PASSWORD_URL =
  "https://admin.khazencafe.com/api/v1/auth/reset-password";

function parseJsonSafely(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (!trimmed || trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    return typeof parsed === "object" && parsed !== null
      ? parsed as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

export default function ResetPasswordComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    email: "",
    token: "",
    password: "",
    password_confirmation: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const queryEmail = searchParams.get("email") || "";
    const queryToken = searchParams.get("token") || "";
    if (queryEmail || queryToken) {
      queueMicrotask(() => setFormData((prev) => ({
        ...prev,
        email: queryEmail || prev.email,
        token: queryToken || prev.token,
      })));
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (formData.password !== formData.password_confirmation) {
      setError("Password and confirmation do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(RESET_PASSWORD_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          token: formData.token.trim(),
          password: formData.password,
          password_confirmation: formData.password_confirmation,
        }),
      });

      const rawText = await res.text();
      const json = parseJsonSafely(rawText);

      if (!res.ok) {
        const validationMsg =
          json?.errors && typeof json.errors === "object"
            ? Object.values(json.errors).flat()[0]
            : null;
        throw new Error(
          String(
            validationMsg || json?.message || "Failed to reset password."
          )
        );
      }

      setSuccessMessage(
        typeof json?.message === "string"
          ? json.message
          : "Your password has been reset successfully. Redirecting to login..."
      );
      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full text-stone-900 dark:text-white transition-colors duration-300">
      {/* ফিরে যাওয়ার বাটন */}
      <Link
        href="/login"
        className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-400 hover:text-[#b87328] dark:hover:text-[#ce893b] transition-colors text-sm font-medium mb-8"
      >
        <ArrowLeft size={16} /> Back to Login
      </Link>

      {/* হেডার */}
      <div className="mb-8 text-center lg:text-left">
        <h2 className="text-3xl md:text-4xl font-black text-white dark:text-white mb-2">
          Reset Password
        </h2>
        <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">
          Enter your email, reset token, and choose a new password for your
          account.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
          <AlertCircle
            size={18}
            className="text-red-600 dark:text-red-400 shrink-0 mt-0.5"
          />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3">
          <CheckCircle2
            size={18}
            className="text-green-700 dark:text-green-400 shrink-0 mt-0.5"
          />
          <p className="text-sm text-green-700 dark:text-green-400">
            {successMessage}
          </p>
        </div>
      )}

      {/* ফর্ম */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="relative">
          <Mail
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
          />
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Email Address"
            className="w-full bg-white dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
          />
        </div>

        <div className="relative">
          <KeyRound
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
          />
          <input
            type="text"
            name="token"
            required
            value={formData.token}
            onChange={handleInputChange}
            placeholder="Reset Token"
            className="w-full bg-white dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
          />
        </div>

        <div className="relative">
          <Lock
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
          />
          <input
            type="password"
            name="password"
            required
            minLength={6}
            value={formData.password}
            onChange={handleInputChange}
            placeholder="New Password"
            className="w-full bg-white dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
          />
        </div>

        <div className="relative">
          <Lock
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
          />
          <input
            type="password"
            name="password_confirmation"
            required
            minLength={6}
            value={formData.password_confirmation}
            onChange={handleInputChange}
            placeholder="Confirm New Password"
            className="w-full bg-white dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
          />
        </div>

        <button
          type="submit"
          data-no-loader
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-[#ce893b] hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl transition-all duration-300 disabled:opacity-70 cursor-pointer"
        >
          {isLoading ? "Resetting Password..." : "Reset Password"}
          {!isLoading && <ArrowRight size={18} />}
        </button>
      </form>
    </div>
  );
}