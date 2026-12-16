import { NextResponse } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://admin.khazencafe.com/api/v1";

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // ব্যাকএন্ড API-তে রিকোয়েস্ট পাঠান
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        // যদি ব্যাকএন্ড এরর দেয়
        if (!response.ok) {
            return NextResponse.json(
                { message: data.message || 'Login failed' },
                { status: response.status }
            );
        }

        // 🔥 টোকেন এবং ইউজার ডাটা সঠিকভাবে বের করুন
        const token = data.token || data.access_token;
        const user = data.data || data.user;

        if (!token || !user) {
            return NextResponse.json(
                { message: "Invalid response from backend. Missing token or user data." },
                { status: 500 }
            );
        }

        // সফল হলে HttpOnly কুকি সেট করুন
        const res = NextResponse.json({ user }, { status: 200 });

        res.cookies.set({
            name: 'auth_token',
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // ৭ দিন
        });

        return res;
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Internal Server Error";
        console.error("Login API Error:", message);
        return NextResponse.json(
            { message },
            { status: 500 }
        );
    }
}