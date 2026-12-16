import { NextResponse } from "next/server";

const API_BASE_URL = "https://admin.khazencafe.com/api/v1";

export async function GET() {
  try {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load categories";
    return NextResponse.json(
      { message },
      { status: 500 }
    );
  }
}