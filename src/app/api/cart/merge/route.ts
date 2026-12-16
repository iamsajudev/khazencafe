import { mergeGuestCart } from "@/lib/server-api";

export async function POST() {
    return mergeGuestCart();
}
