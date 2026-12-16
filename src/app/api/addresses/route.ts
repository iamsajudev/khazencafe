// src/app/api/addresses/route.ts
import { forwardAuthenticatedRequest } from "@/lib/server-api";

const ADDRESSES_ENDPOINT = "/account/addresses";

export async function GET(request: Request) {
    return forwardAuthenticatedRequest(request, ADDRESSES_ENDPOINT);
}

export async function POST(request: Request) {
    return forwardAuthenticatedRequest(request, ADDRESSES_ENDPOINT);
}