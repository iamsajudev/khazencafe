import { forwardAuthenticatedRequest } from "@/lib/server-api";

type RouteContext = { params: Promise<{ product: string }> };

export async function DELETE(
    request: Request,
    { params }: RouteContext
) {
    const { product } = await params;
    return forwardAuthenticatedRequest(
        request,
        `/account/wishlist/${encodeURIComponent(product)}`
    );
}
