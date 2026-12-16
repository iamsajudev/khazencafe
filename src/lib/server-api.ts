import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_BASE_URL = (
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://admin.khazencafe.com/api/v1"
).replace(/\/+$/, "");

const GUEST_CART_TOKEN_COOKIE = "guest_cart_token";
// The backend's accepted guest-token header is not specified in the available contract.
const GUEST_CART_TOKEN_HEADER = process.env.GUEST_CART_TOKEN_HEADER;

type JsonRecord = Record<string, unknown>;

function extractGuestCartToken(payload: unknown): string | null {
    if (typeof payload !== "object" || payload === null) return null;
    const record = payload as JsonRecord;
    const data =
        typeof record.data === "object" && record.data !== null
            ? record.data as JsonRecord
            : null;
    const token = record.guest_cart_token ?? data?.guest_cart_token;
    return typeof token === "string" && /^[a-f0-9]{64}$/.test(token)
        ? token
        : null;
}

function removeGuestToken(payload: unknown): unknown {
    if (Array.isArray(payload)) return payload.map(removeGuestToken);
    if (typeof payload !== "object" || payload === null) return payload;

    return Object.fromEntries(
        Object.entries(payload).flatMap(([key, value]) =>
            key === "guest_cart_token" || key === "guest_token"
                ? []
                : [[key, removeGuestToken(value)]]
        )
    );
}

function setGuestCartCookie(response: NextResponse, token: string) {
    response.cookies.set({
        name: GUEST_CART_TOKEN_COOKIE,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });
}

function clearGuestCartCookie(response: NextResponse) {
    response.cookies.set({
        name: GUEST_CART_TOKEN_COOKIE,
        value: "",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
}

async function readBackendJson(response: Response, endpoint: string) {
    const text = await response.text();
    if (!text) return null;

    try {
        return JSON.parse(text) as unknown;
    } catch {
        console.error(`Backend returned a non-JSON response for ${endpoint}.`);
        return undefined;
    }
}

export async function forwardAuthenticatedRequest(
    request: Request,
    endpoint: string,
    method = request.method
) {
    const token = (await cookies()).get("auth_token")?.value;

    if (!token) {
        return NextResponse.json({ message: "Unauthenticated" }, { status: 401 });
    }

    const headers = new Headers({
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
    });
    const body = method === "GET" || method === "HEAD"
        ? undefined
        : await request.text();

    if (body) {
        headers.set("Content-Type", request.headers.get("content-type") || "application/json");
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method,
            headers,
            body,
            cache: "no-store",
        });
        const text = await response.text();

        if (!text) {
            return new NextResponse(null, { status: response.status });
        }

        try {
            return NextResponse.json(JSON.parse(text), { status: response.status });
        } catch {
            console.error(`Backend returned a non-JSON response for ${endpoint}.`);
            return NextResponse.json(
                { message: "The backend returned an invalid response." },
                { status: 502 }
            );
        }
    } catch (error) {
        console.error(`Backend request failed for ${endpoint}:`, error);
        return NextResponse.json(
            { message: "Unable to reach the backend." },
            { status: 502 }
        );
    }
}

export async function forwardPublicRequest(endpoint: string) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: { Accept: "application/json" },
            cache: "no-store",
        });
        const payload = await readBackendJson(response, endpoint);
        if (payload === undefined) {
            return NextResponse.json(
                { message: "The backend returned an invalid response." },
                { status: 502 }
            );
        }
        return payload === null
            ? new NextResponse(null, { status: response.status })
            : NextResponse.json(payload, { status: response.status });
    } catch (error) {
        console.error(`Backend request failed for ${endpoint}:`, error);
        return NextResponse.json(
            { message: "Unable to reach the backend." },
            { status: 502 }
        );
    }
}

export async function forwardGuestCartRequest(
    request: Request,
    endpoint: string,
    method = request.method
) {
    const cookieStore = await cookies();
    const authToken = cookieStore.get("auth_token")?.value;
    let guestToken: string | null | undefined =
        cookieStore.get(GUEST_CART_TOKEN_COOKIE)?.value;
    const guestTokenHeader = GUEST_CART_TOKEN_HEADER;

    if (
        !authToken &&
        !guestTokenHeader &&
        (Boolean(guestToken) || endpoint !== "/cart")
    ) {
        return NextResponse.json(
            { message: "Guest cart token forwarding is not configured on the server." },
            { status: 503 }
        );
    }

    const makeHeaders = (token?: string) => {
        const headers = new Headers({ Accept: "application/json" });
        if (authToken) {
            headers.set("Authorization", `Bearer ${authToken}`);
        } else if (token && guestTokenHeader) {
            headers.set(guestTokenHeader, token);
        }
        return headers;
    };

    const body = method === "GET" || method === "HEAD"
        ? undefined
        : await request.text();

    try {
        if (!authToken && !guestToken && endpoint !== "/cart") {
            const cartResponse = await fetch(`${API_BASE_URL}/cart`, {
                method: "GET",
                headers: makeHeaders(),
                cache: "no-store",
            });
            const cartPayload = await readBackendJson(cartResponse, "/cart");
            guestToken = extractGuestCartToken(cartPayload);

            if (!cartResponse.ok) {
                return NextResponse.json(
                    removeGuestToken(cartPayload) ?? { message: "Unable to initialize the guest cart." },
                    { status: cartResponse.status }
                );
            }
            if (!guestToken) {
                return NextResponse.json(
                    { message: "The backend did not return a guest cart token." },
                    { status: 502 }
                );
            }
        }

        const headers = makeHeaders(guestToken || undefined);
        if (body) {
            headers.set(
                "Content-Type",
                request.headers.get("content-type") || "application/json"
            );
        }

        const backendResponse = await fetch(`${API_BASE_URL}${endpoint}`, {
            method,
            headers,
            body,
            cache: "no-store",
        });
        const payload = await readBackendJson(backendResponse, endpoint);
        if (payload === undefined) {
            return NextResponse.json(
                { message: "The backend returned an invalid response." },
                { status: 502 }
            );
        }

        const response = payload === null
            ? new NextResponse(null, { status: backendResponse.status })
            : NextResponse.json(removeGuestToken(payload), {
                status: backendResponse.status,
            });
        const returnedToken = extractGuestCartToken(payload);
        if (returnedToken) setGuestCartCookie(response, returnedToken);
        else if (guestToken) setGuestCartCookie(response, guestToken);
        if (endpoint === "/cart" && method === "DELETE" && backendResponse.ok) {
            clearGuestCartCookie(response);
        }
        return response;
    } catch (error) {
        console.error(`Backend request failed for ${endpoint}:`, error);
        return NextResponse.json(
            { message: "Unable to reach the backend." },
            { status: 502 }
        );
    }
}

export async function mergeGuestCart() {
    const cookieStore = await cookies();
    const authToken = cookieStore.get("auth_token")?.value;
    const guestToken = cookieStore.get(GUEST_CART_TOKEN_COOKIE)?.value;

    if (!authToken) {
        return NextResponse.json({ message: "Unauthenticated" }, { status: 401 });
    }
    if (!guestToken) {
        return NextResponse.json({ message: "No guest cart to merge." }, { status: 400 });
    }

    try {
        const backendResponse = await fetch(`${API_BASE_URL}/cart/merge`, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({ guest_token: guestToken }),
            cache: "no-store",
        });
        const payload = await readBackendJson(backendResponse, "/cart/merge");
        if (payload === undefined) {
            return NextResponse.json(
                { message: "The backend returned an invalid response." },
                { status: 502 }
            );
        }

        const response = payload === null
            ? new NextResponse(null, { status: backendResponse.status })
            : NextResponse.json(removeGuestToken(payload), {
                status: backendResponse.status,
            });
        if (backendResponse.ok) clearGuestCartCookie(response);
        return response;
    } catch (error) {
        console.error("Backend request failed for /cart/merge:", error);
        return NextResponse.json(
            { message: "Unable to reach the backend." },
            { status: 502 }
        );
    }
}
