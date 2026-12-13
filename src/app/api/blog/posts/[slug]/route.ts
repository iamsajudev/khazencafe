// src/app/api/blog/posts/[slug]/route.ts
import { NextResponse } from 'next/server';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ slug: string }> } // 👈 Promise টাইপ
) {
    try {
        const { slug } = await params; // 👈 await করতে হবে
        const response = await fetch(`https://admin.khazencafe.com/api/v1/blog/posts/${slug}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            cache: 'no-store',
        });

        const data = await response.json();
        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}