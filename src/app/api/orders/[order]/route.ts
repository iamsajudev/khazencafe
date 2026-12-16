import { forwardAuthenticatedRequest } from "@/lib/server-api";

type RouteContext = { params: Promise<{ order: string }> };

export async function GET(request: Request, { params }: RouteContext) {
    const { order } = await params;
    return forwardAuthenticatedRequest(
        request,
        `/orders/${encodeURIComponent(order)}`
    );
}
