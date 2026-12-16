import { forwardGuestCartRequest } from "@/lib/server-api";

export async function GET(request: Request) {
    return forwardGuestCartRequest(request, "/cart");
}

export async function DELETE(request: Request) {
    return forwardGuestCartRequest(request, "/cart");
}
