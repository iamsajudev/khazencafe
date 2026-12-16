import { forwardPublicRequest } from "@/lib/server-api";

export async function GET() {
    return forwardPublicRequest("/shipping/methods");
}
