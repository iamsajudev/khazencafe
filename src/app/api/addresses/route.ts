// src/app/api/addresses/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    // Next.js 15-এ cookies() এখন await করতে হয়
    const cookieStore = await cookies(); 
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ message: 'Unauthenticated' }, { status: 401 });
    }

    // সরাসরি ব্যাকএন্ডের URL ব্যবহার করুন (পরিবেশ ভেরিয়েবলের উপর নির্ভর না করে)
    const backendUrl = 'https://admin.khazencafe.com/api/v1/account/addresses';

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      cache: 'no-store', // ডাটা যাতে ক্যাশ না হয়
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });

  } catch (error) {
    console.error("Address API Error:", error); // সার্ভার কনসোলে লগ দেখতে
    return NextResponse.json(
      { message: 'Internal Server Error' }, 
      { status: 500 }
    );
  }
}