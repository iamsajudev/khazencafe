import { forwardGuestCartRequest } from "@/lib/server-api";

type RouteContext = { params: Promise<{ variantId: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
    const { variantId } = await params;
    return forwardGuestCartRequest(
        request,
        `/cart/items/${encodeURIComponent(variantId)}`
    );
}

export async function DELETE(request: Request, { params }: RouteContext) {
    const { variantId } = await params;
    return forwardGuestCartRequest(
        request,
        `/cart/items/${encodeURIComponent(variantId)}`
    );
}
