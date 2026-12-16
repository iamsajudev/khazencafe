import { create } from 'zustand';

export interface QuickViewItem {
  id: number;
  variantId?: number | string;
  name: string;
  description: string;
  price: string;
  priceNum: number;
  rating: string;
  image: string;
  tag: string;
}

interface QuickViewStore {
  isQuickViewOpen: boolean;
  activeProduct: QuickViewItem | null;
  openQuickView: (product: QuickViewItem) => void;
  closeQuickView: () => void;
}

export const useQuickViewStore = create<QuickViewStore>((set) => ({
  isQuickViewOpen: false,
  activeProduct: null,
  openQuickView: (product) => set({ isQuickViewOpen: true, activeProduct: product }),
  closeQuickView: () => set({ isQuickViewOpen: false, activeProduct: null }),
}));