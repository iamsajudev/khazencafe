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
}

export const useCartStore = create<CartStore>()(
    persist(
        (set) => ({
            isCartOpen: false,
            cartItems: [], // শুরুতে খালি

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
        }),
        {
            name: 'khazen-cart-storage', // LocalStorage-এ যে নামে সেভ হবে
            // isCartOpen স্টেটটি সেভ হবে না, যাতে রিলোড দিলে কার্ট ড্রয়ার নিজে থেকে খুলে না যায়
            partialize: (state) => ({ cartItems: state.cartItems }),
        }
    )
);