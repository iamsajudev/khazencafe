// src/app/api/blog/categories/route.ts
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const response = await fetch('https://admin.khazencafe.com/api/v1/blog/categories', {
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