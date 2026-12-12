import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
    id: number;
    name: string;
    email: string;
    phone?: string;
}

interface AuthStore {
    user: User | null;
    isAuthenticated: boolean;
    login: (userData: User) => void;
    logout: () => void;
    updateUser: (userData: Partial<User>) => void;
}

export const useAuthStore = create<AuthStore>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,

            login: (userData) => set({
                user: userData,
                isAuthenticated: true
            }),

            logout: () => set({
                user: null,
                isAuthenticated: false
            }),

            updateUser: (userData) => set((state) => ({
                user: state.user ? { ...state.user, ...userData } : null
            })),
        }),
        {
            name: 'khazen-auth-storage', // LocalStorage-এ এই নামে সেভ হবে
            // এটি নিশ্চিত করে যে LocalStorage থেকে ডাটা লোড হওয়ার আগে স্টোর রেন্ডার হবে না
            skipHydration: false,
        }
    )
);