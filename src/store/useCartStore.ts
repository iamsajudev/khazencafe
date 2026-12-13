// src/store/useCartStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
    id: number;
    name: string;
    price: number;
    image: string;
    quantity: number;
}

interface CartStore {
    isCartOpen: boolean;
    cartItems: CartItem[];
    openCart: () => void;
    closeCart: () => void;
    addToCart: (item: Omit<CartItem, 'quantity'>) => void;
    removeFromCart: (id: number) => void;
    updateQuantity: (id: number, quantity: number) => void;
    clearCart: () => void; // 👈 নতুন লাইন যোগ করুন
}

export const useCartStore = create<CartStore>()(
    persist(
        (set) => ({
            isCartOpen: false,
            cartItems: [],

            openCart: () => set({ isCartOpen: true }),
            closeCart: () => set({ isCartOpen: false }),

            addToCart: (item) => set((state) => {
                const existingItem = state.cartItems.find((i) => i.id === item.id);
                if (existingItem) {
                    return {
                        cartItems: state.cartItems.map((i) =>
                            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                        ),
                    };
                }
                return { cartItems: [...state.cartItems, { ...item, quantity: 1 }] };
            }),

            removeFromCart: (id) => set((state) => ({
                cartItems: state.cartItems.filter((item) => item.id !== id)
            })),

            updateQuantity: (id, quantity) => set((state) => ({
                cartItems: state.cartItems.map((item) =>
                    item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item
                )
            })),

            // 👇 নতুন ফাংশন
            clearCart: () => set({ cartItems: [] }),
        }),
        {
            name: 'khazen-cart-storage',
            partialize: (state) => ({ cartItems: state.cartItems }),
        }
    )
);