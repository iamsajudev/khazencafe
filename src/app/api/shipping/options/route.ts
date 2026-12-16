import { forwardGuestCartRequest } from "@/lib/server-api";

export async function POST(request: Request) {
    return forwardGuestCartRequest(request, "/shipping/options");
}
