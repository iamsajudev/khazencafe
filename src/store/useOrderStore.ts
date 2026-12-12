import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface OrderItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export interface Order {
    id: string;
    date: string;
    items: OrderItem[];
    total: number;
    status: 'Processing' | 'Shipped' | 'Delivered';
    shippingAddress: {
        name: string;
        email: string;
        phone: string;
        address: string;
        city: string;
        state: string;
        zip: string;
    };
}

interface OrderStore {
    orders: Order[];
    addOrder: (order: Order) => void;
}

export const useOrderStore = create<OrderStore>()(
    persist(
        (set) => ({
            orders: [],
            addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
        }),
        {
            name: 'khazen-order-storage', // LocalStorage-এ সেভ হবে
        }
    )
);