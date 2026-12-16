import { forwardAuthenticatedRequest } from "@/lib/server-api";

export async function GET(request: Request) {
    return forwardAuthenticatedRequest(request, "/orders");
}
