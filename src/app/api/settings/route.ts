import { NextResponse } from "next/server";

const BACKEND_SETTINGS_URL = "https://admin.khazencafe.com/api/v1/site-information";

export async function GET() {
    try {
        const response = await fetch(BACKEND_SETTINGS_URL, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            cache: "no-store",
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error("Settings API Error:", error);
        return NextResponse.json(
            { success: false, message: "Internal Server Error" },
            { status: 500 }
        );
    }
}