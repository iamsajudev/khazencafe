import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // ব্যাকএন্ড API-তে রিকোয়েস্ট পাঠান
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        if (!response.ok) {
            return NextResponse.json({ message: data.message || 'Login failed' }, { status: response.status });
        }

        // সফল হলে HttpOnly কুকি সেট করুন
        const res = NextResponse.json({ user: data.data }, { status: 200 });

        res.cookies.set({
            name: 'auth_token',
            value: data.token,
            httpOnly: true, // জাভাস্ক্রিপ্ট দিয়ে কুকি অ্যাক্সেস করা যাবে না (সিকিউর)
            secure: process.env.NODE_ENV === 'production', // প্রোডাকশনে HTTPS-এ কাজ করবে
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // ৭ দিন পর এক্সপায়ার হবে
        });

        return res;
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}