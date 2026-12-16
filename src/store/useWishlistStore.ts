import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WishlistItem {
    id: number;
    variantId?: number | string;
    name: string;
    slug?: string;
    category: string;
    price: string;
    priceNum?: number;
    image: string;
    inStock: boolean;
}

interface WishlistStore {
    wishlistItems: WishlistItem[];
    addToWishlist: (item: WishlistItem) => void;
    removeFromWishlist: (id: number) => void;
}

export const useWishlistStore = create<WishlistStore>()(
    persist(
        (set) => ({
            wishlistItems: [], // শুরুতে খালি থাকবে

            addToWishlist: (item) => set((state) => {
                if (state.wishlistItems.find((i) => i.id === item.id)) return state;
                return { wishlistItems: [...state.wishlistItems, item] };
            }),

            removeFromWishlist: (id) => set((state) => ({
                wishlistItems: state.wishlistItems.filter((item) => item.id !== id)
            })),
        }),
        {
            name: 'khazen-wishlist-storage', // LocalStorage-এ যে নামে সেভ হবে
        }
    )
);