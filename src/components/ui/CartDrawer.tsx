"use client";

import { useEffect, useRef } from "react";
import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import OptimizedImage from "@/components/ui/OptimizedImage";

export default function CartDrawer() {
  const { isCartOpen, closeCart, cartItems, removeFromCart, updateQuantity } = useCartStore();
  const drawerRef = useRef<HTMLDivElement>(null);

  // ড্রয়ার খোলা থাকলে ব্যাকগ্রাউন্ড স্ক্রল বন্ধ রাখার জন্য
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isCartOpen]);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <>
      {/* ওভারলে (ড্রয়ারের বাইরে ক্লিক করলে বন্ধ হবে) */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] transition-opacity duration-300 ${
          isCartOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={closeCart}
      />

      {/* ড্রয়ার */}
      <div
        ref={drawerRef}
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-[#0a0a0a] border-l border-white/10 z-[100] flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* ড্রয়ার হেডার */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            Your Cart
            <span className="text-[#ce893b] text-sm bg-[#ce893b]/10 px-2 py-0.5 rounded-full">
              {cartItems.length}
            </span>
          </h2>
          <button
            onClick={closeCart}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-stone-400 hover:bg-[#ce893b] hover:text-black transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* ড্রয়ার বডি (কার্ট আইটেম) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <ShoppingBag size={32} className="text-stone-500" />
              </div>
              <h3 className="text-white font-bold mb-2">Your cart is empty</h3>
              <p className="text-stone-400 text-sm mb-6">Add some delicious items to get started.</p>
              <button
                onClick={closeCart}
                className="px-6 py-3 bg-[#ce893b] text-black text-sm font-bold uppercase tracking-wider rounded-lg hover:bg-white transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 border border-white/5 bg-[#121212] p-3 rounded-xl">
                <OptimizedImage
                  fill={false}
                  width={80}
                  height={80}
                  sizes="80px"
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg border border-white/10"
                />
                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-white font-bold text-sm line-clamp-1">{item.name}</h4>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-stone-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="text-[#ce893b] font-bold text-sm mb-3">${item.price.toFixed(2)}</p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-3 bg-white/5 rounded-lg px-2 py-1 border border-white/10">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-stone-400 hover:text-white transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-white text-sm font-medium w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-stone-400 hover:text-white transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* ড্রয়ার ফুটার (সাবটোটাল এবং চেকআউট) */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-[#121212]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-stone-400">Subtotal</span>
              <span className="text-xl font-black text-white">${subtotal.toFixed(2)}</span>
            </div>
            <p className="text-xs text-stone-500 mb-6 text-center">Shipping & taxes calculated at checkout.</p>
            <Link
              href="/checkout"
              className="w-full flex items-center justify-center py-4 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm rounded-xl hover:bg-white transition-colors"
              onClick={closeCart}
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>
    </>
  );
}