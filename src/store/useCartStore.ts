// src/store/useCartStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
    id: number;
    variantId?: number | string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    backendSyncedQuantity?: number;
}

interface CartStore {
    isCartOpen: boolean;
    cartItems: CartItem[];
    isBackendCartReady: boolean;
    cartSyncError: string | null;
    openCart: () => void;
    closeCart: () => void;
    addToCart: (item: Omit<CartItem, 'quantity'>) => void;
    removeFromCart: (id: number) => void;
    updateQuantity: (id: number, quantity: number) => void;
    clearCart: () => void;
    ensureBackendCart: () => Promise<void>;
}

async function sendCartRequest(
    path: string,
    method: string,
    body?: Record<string, unknown>
) {
    const response = await fetch(path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });
    const payload: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        const message =
            typeof payload === "object" &&
            payload !== null &&
            "message" in payload &&
            typeof payload.message === "string"
                ? payload.message
                : `Cart request failed (${response.status}).`;
        throw new Error(message);
    }

    return payload;
}

let ensureCartPromise: Promise<void> | null = null;

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => {
            const syncItemQuantity = async (
                item: CartItem,
                quantity: number,
                method: "POST" | "PATCH"
            ) => {
                if (!item.variantId) {
                    throw new Error(`${item.name} is missing a purchasable variant.`);
                }

                const path = method === "POST"
                    ? "/api/cart/items"
                    : `/api/cart/items/${encodeURIComponent(String(item.variantId))}`;
                const body = method === "POST"
                    ? { variant_id: item.variantId, quantity }
                    : { quantity };

                await sendCartRequest(path, method, body);
                set((state) => ({
                    cartItems: state.cartItems.map((cartItem) =>
                        cartItem.id === item.id
                            ? { ...cartItem, backendSyncedQuantity: quantity }
                            : cartItem
                    ),
                    cartSyncError: null,
                }));
            };

            const recordSyncError = (error: unknown) => {
                set({
                    cartSyncError:
                        error instanceof Error ? error.message : "Unable to sync cart.",
                });
            };

            return {
            isCartOpen: false,
            cartItems: [],
            isBackendCartReady: false,
            cartSyncError: null,

            openCart: () => set({ isCartOpen: true }),
            closeCart: () => set({ isCartOpen: false }),

            addToCart: (item) => {
                const existingItem = get().cartItems.find((cartItem) => cartItem.id === item.id);
                const nextItem: CartItem = existingItem
                    ? {
                        ...existingItem,
                        ...item,
                        variantId: existingItem.variantId ?? item.variantId,
                        quantity: existingItem.quantity + 1,
                    }
                    : { ...item, quantity: 1, backendSyncedQuantity: 0 };

                set((state) => ({
                    cartItems: existingItem
                        ? state.cartItems.map((cartItem) =>
                            cartItem.id === item.id ? nextItem : cartItem
                        )
                        : [...state.cartItems, nextItem],
                    cartSyncError: null,
                }));

                if (get().isBackendCartReady) {
                    const method = existingItem ? "PATCH" : "POST";
                    void syncItemQuantity(
                        nextItem,
                        nextItem.quantity,
                        method
                    ).catch(recordSyncError);
                }
            },

            removeFromCart: (id) => {
                const item = get().cartItems.find((cartItem) => cartItem.id === id);
                set((state) => ({
                    cartItems: state.cartItems.filter((cartItem) => cartItem.id !== id),
                    cartSyncError: null,
                }));

                if (get().isBackendCartReady && item?.backendSyncedQuantity) {
                    if (!item.variantId) {
                        recordSyncError(new Error(`${item.name} is missing a purchasable variant.`));
                        return;
                    }
                    void sendCartRequest(
                        `/api/cart/items/${encodeURIComponent(String(item.variantId))}`,
                        "DELETE"
                    ).catch(recordSyncError);
                }
            },

            updateQuantity: (id, quantity) => {
                const nextQuantity = Math.max(1, quantity);
                const item = get().cartItems.find((cartItem) => cartItem.id === id);
                set((state) => ({
                    cartItems: state.cartItems.map((cartItem) =>
                        cartItem.id === id
                            ? { ...cartItem, quantity: nextQuantity }
                            : cartItem
                    ),
                    cartSyncError: null,
                }));

                if (
                    get().isBackendCartReady &&
                    item?.backendSyncedQuantity &&
                    item.variantId
                ) {
                    void syncItemQuantity(
                        { ...item, quantity: nextQuantity },
                        nextQuantity,
                        "PATCH"
                    ).catch(recordSyncError);
                }
            },

            clearCart: () => set({
                cartItems: [],
                isBackendCartReady: false,
                cartSyncError: null,
            }),

            ensureBackendCart: async () => {
                if (get().isBackendCartReady) return;
                if (ensureCartPromise) return ensureCartPromise;

                ensureCartPromise = (async () => {
                    await sendCartRequest("/api/cart", "GET");

                    for (const item of get().cartItems) {
                        if (!item.variantId) {
                            throw new Error(`${item.name} is missing a purchasable variant.`);
                        }

                        const syncedQuantity = item.backendSyncedQuantity || 0;
                        if (syncedQuantity === item.quantity) continue;

                        if (syncedQuantity === 0) {
                            await syncItemQuantity(item, item.quantity, "POST");
                        } else {
                            await syncItemQuantity(item, item.quantity, "PATCH");
                        }
                    }

                    set({ isBackendCartReady: true, cartSyncError: null });
                })();

                try {
                    await ensureCartPromise;
                } catch (error) {
                    recordSyncError(error);
                    throw error;
                } finally {
                    ensureCartPromise = null;
                }
            },
            };
        },
        {
            name: 'khazen-cart-storage',
            partialize: (state) => ({
                cartItems: state.cartItems,
                isBackendCartReady: state.isBackendCartReady,
            }),
        }
    )
);