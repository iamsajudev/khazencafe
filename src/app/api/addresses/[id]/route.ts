import { forwardAuthenticatedRequest } from "@/lib/server-api";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
    const { id } = await params;
    return forwardAuthenticatedRequest(
        request,
        `/account/addresses/${encodeURIComponent(id)}`
    );
}

export async function DELETE(request: Request, { params }: RouteContext) {
    const { id } = await params;
    return forwardAuthenticatedRequest(
        request,
        `/account/addresses/${encodeURIComponent(id)}`
    );
}
