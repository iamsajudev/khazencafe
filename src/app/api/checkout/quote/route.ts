import { forwardGuestCartRequest } from "@/lib/server-api";

export async function POST(request: Request) {
    return forwardGuestCartRequest(request, "/checkout/quote");
}
