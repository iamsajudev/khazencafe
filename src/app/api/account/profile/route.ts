import { forwardAuthenticatedRequest } from "@/lib/server-api";

const PROFILE_ENDPOINT = "/auth/me";

export async function GET(request: Request) {
    return forwardAuthenticatedRequest(request, PROFILE_ENDPOINT);
}

export async function PUT(request: Request) {
    return forwardAuthenticatedRequest(request, PROFILE_ENDPOINT);
}
