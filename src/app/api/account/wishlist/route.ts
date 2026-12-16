import { forwardAuthenticatedRequest } from "@/lib/server-api";

export async function GET(request: Request) {
    return forwardAuthenticatedRequest(request, "/account/wishlist");
}

export async function POST(request: Request) {
    return forwardAuthenticatedRequest(request, "/account/wishlist");
}
