// src/app/api/register/route.ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // ⚠️ এখানে আপনার ব্যাকএন্ডের আসল URL দিন
        const backendUrl = process.env.NEXT_PUBLIC_API_URL || "https://admin.khazencafe.com/api/v1";

        // যেহেতু আপনার .env.local এ /api লেখা আছে, তাই আমরা সরাসরি ফুল URL ব্যবহার করছি
        const response = await fetch(`https://admin.khazencafe.com/api/v1/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        if (!response.ok) {
            return NextResponse.json(data, { status: response.status });
        }

        return NextResponse.json(data, { status: 200 });

    } catch (error) {
        console.error("Registration Error:", error);
        return NextResponse.json(
            { message: 'Internal Server Error' },
            { status: 500 }
        );
    }
}