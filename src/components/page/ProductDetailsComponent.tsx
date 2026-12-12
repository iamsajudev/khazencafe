"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Star, Minus, Plus, ShoppingBag, Heart, ShieldCheck, Truck, RotateCcw, ThumbsUp, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";

const PRODUCT = {
    id: 101,
    name: "Single Origin Beans",
    category: "Beans",
    description: "Experience the rich, complex flavors of our premium single-origin coffee beans. Sourced directly from the highlands of Ethiopia, these beans are carefully roasted to perfection to bring out notes of dark chocolate, citrus, and jasmine.",
    details: "Our Single Origin Beans are hand-picked and sun-dried to preserve their natural sweetness. Roasted in small batches to ensure peak freshness, these beans offer a clean, vibrant cup with a smooth finish. Perfect for pour-over or French press.",
    price: "$18.00",
    priceNum: 18.00,
    rating: "4.9",
    reviewsCount: 124,
    image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=1200&auto=format&fit=crop",
    features: ["100% Arabica Beans", "Medium Roast", "Notes: Chocolate, Citrus, Jasmine", "Weight: 500g"],
};

// ডেমো রিভিউ ডাটা
const INITIAL_REVIEWS = [
    { id: 1, name: "Sarah J.", rating: 5, date: "2 days ago", comment: "Absolutely love these beans! The flavor is rich and smooth. Will definitely buy again.", verified: true },
    { id: 2, name: "Michael C.", rating: 4, date: "1 week ago", comment: "Great quality beans, but I prefer a slightly darker roast. Still, a solid choice.", verified: true },
];

// রিলেটেড প্রোডাক্ট ডাটা
const RELATED_PRODUCTS = [
    { id: 102, name: "Handcrafted Syrups", price: "$12.00", priceNum: 12.00, image: "https://images.unsplash.com/photo-1596484552993-9d1fb20a9a2d?q=80&w=800&auto=format&fit=crop" },
    { id: 103, name: "Signature Mugs", price: "$25.00", priceNum: 25.00, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop" },
    { id: 104, name: "Brewing Gear", price: "$45.00", priceNum: 45.00, image: "https://images.unsplash.com/photo-1610889556528-9a770e32642f?q=80&w=800&auto=format&fit=crop" },
    { id: 105, name: "Ceramic Pour-Over", price: "$28.00", priceNum: 28.00, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop" },
];

export default function ProductDetailsComponent() {
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description"); // description | details | reviews
    const [reviews, setReviews] = useState(INITIAL_REVIEWS);

    // রিভিউ ফর্ম স্টেট
    const [newReview, setNewReview] = useState({ name: "", comment: "", rating: 5 });
    const [reviewSubmitted, setReviewSubmitted] = useState(false);

    const { addToCart, openCart } = useCartStore();
    const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();

    const isInWishlist = wishlistItems.some((item) => item.id === PRODUCT.id);

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({ id: PRODUCT.id, name: PRODUCT.name, price: PRODUCT.priceNum, image: PRODUCT.image });
        }
        openCart();
    };

    const handleReviewSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const review = {
            id: Date.now(),
            name: newReview.name,
            rating: newReview.rating,
            date: "Just now",
            comment: newReview.comment,
            verified: true,
        };
        setReviews([review, ...reviews]);
        setNewReview({ name: "", comment: "", rating: 5 });
        setReviewSubmitted(true);
        setTimeout(() => setReviewSubmitted(false), 3000);
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] pb-24">
            <PageHeader
                title="Product Details"
                breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: PRODUCT.name }]}
            />

            <div className="max-w-[1300px] mx-auto  mt-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">

                    {/* বাম দিক: বড় ইমেজ */}
                    <div className="relative h-[400px] md:h-[600px] rounded-3xl overflow-hidden border border-white/10 group">
                        <img
                            src={PRODUCT.image}
                            alt={PRODUCT.name}
                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                        />
                        <div className="absolute top-6 left-6 bg-[#c8a951] text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                            {PRODUCT.category}
                        </div>
                    </div>

                    {/* ডান দিক: বিস্তারিত */}
                    <div className="flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={16} className="fill-[#c8a951] text-[#c8a951]" />
                                ))}
                            </div>
                            <span className="text-stone-400 text-sm">({PRODUCT.reviewsCount} reviews)</span>
                        </div>

                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4">{PRODUCT.name}</h1>
                        <p className="text-3xl font-black text-[#c8a951] mb-6">{PRODUCT.price}</p>

                        <p className="text-stone-400 leading-relaxed mb-8">{PRODUCT.description}</p>

                        <div className="grid grid-cols-2 gap-3 mb-8">
                            {PRODUCT.features.map((feat, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm text-stone-300">
                                    <ShieldCheck size={16} className="text-[#c8a951]" /> {feat}
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center gap-4 mb-8">
                            <div className="flex items-center gap-4 bg-white/5 rounded-xl px-4 py-3 border border-white/10">
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-stone-400 hover:text-white transition-colors"><Minus size={16} /></button>
                                <span className="text-white font-bold w-6 text-center">{quantity}</span>
                                <button onClick={() => setQuantity(quantity + 1)} className="text-stone-400 hover:text-white transition-colors"><Plus size={16} /></button>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                className="flex-1 flex items-center justify-center gap-2 bg-[#c8a951] text-black font-bold uppercase tracking-wider text-sm py-3.5 rounded-xl hover:bg-white transition-colors"
                            >
                                <ShoppingBag size={18} /> Add to Cart
                            </button>
                        </div>

                        <button
                            onClick={() => {
                                if (isInWishlist) removeFromWishlist(PRODUCT.id);
                                else addToWishlist({ ...PRODUCT, inStock: true });
                            }}
                            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider border transition-colors ${isInWishlist ? "border-[#c8a951] text-[#c8a951] bg-[#c8a951]/10" : "border-white/20 text-white hover:border-[#c8a951] hover:text-[#c8a951]"
                                }`}
                        >
                            <Heart size={18} fill={isInWishlist ? "currentColor" : "none"} />
                            {isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                        </button>

                        <div className="mt-8 pt-8 border-t border-white/10 grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 text-sm text-stone-400"><Truck size={18} className="text-[#c8a951]" /> Free Shipping over $50</div>
                            <div className="flex items-center gap-3 text-sm text-stone-400"><RotateCcw size={18} className="text-[#c8a951]" /> 30 Days Return Policy</div>
                        </div>
                    </div>
                </div>

                {/* ট্যাব সেকশন (Description, Details, Reviews) */}
                <div className="mb-20">
                    <div className="flex border-b border-white/10 mb-8 overflow-x-auto">
                        {["description", "details", "reviews"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-8 py-4 text-sm font-bold uppercase tracking-wider capitalize transition-colors border-b-2 whitespace-nowrap ${activeTab === tab ? "border-[#c8a951] text-[#c8a951]" : "border-transparent text-stone-500 hover:text-white"
                                    }`}
                            >
                                {tab} {tab === "reviews" && `(${reviews.length})`}
                            </button>
                        ))}
                    </div>

                    <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                        {/* Description ট্যাব */}
                        {activeTab === "description" && (
                            <div className="space-y-4 text-stone-400 leading-relaxed">
                                <p>{PRODUCT.description}</p>
                                <p>{PRODUCT.details}</p>
                            </div>
                        )}

                        {/* Details ট্যাব */}
                        {activeTab === "details" && (
                            <ul className="space-y-4">
                                {PRODUCT.features.map((feat, idx) => (
                                    <li key={idx} className="flex items-center gap-3 text-stone-300 border-b border-white/5 pb-3 last:border-0">
                                        <div className="w-2 h-2 rounded-full bg-[#c8a951]" /> {feat}
                                    </li>
                                ))}
                            </ul>
                        )}

                        {/* Reviews ট্যাব */}
                        {activeTab === "reviews" && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                {/* রিভিউ লিস্ট */}
                                <div className="lg:col-span-2 space-y-6">
                                    {reviews.map((review) => (
                                        <div key={review.id} className="bg-[#0a0a0a] border border-white/5 p-6 rounded-xl">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-[#c8a951]/20 flex items-center justify-center text-[#c8a951] font-bold">
                                                        {review.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-white font-bold text-sm flex items-center gap-2">
                                                            {review.name}
                                                            {review.verified && <CheckCircle2 size={12} className="text-[#c8a951]" title="Verified Purchase" />}
                                                        </h4>
                                                        <p className="text-stone-500 text-xs">{review.date}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={12} className={i < review.rating ? "fill-[#c8a951] text-[#c8a951]" : "text-stone-600"} />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-stone-400 text-sm leading-relaxed">{review.comment}</p>
                                            <button className="mt-4 flex items-center gap-2 text-xs text-stone-500 hover:text-[#c8a951] transition-colors">
                                                <ThumbsUp size={14} /> Helpful
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                {/* রিভিউ ফর্ম */}
                                <div className="lg:col-span-1">
                                    <div className="bg-[#0a0a0a] border border-white/10 p-6 rounded-xl sticky top-24">
                                        <h3 className="text-lg font-bold text-white mb-4">Write a Review</h3>
                                        {reviewSubmitted ? (
                                            <div className="text-center py-8">
                                                <CheckCircle2 size={40} className="text-[#c8a951] mx-auto mb-3" />
                                                <p className="text-white font-bold">Thank you!</p>
                                                <p className="text-stone-400 text-sm">Your review has been submitted.</p>
                                            </div>
                                        ) : (
                                            <form onSubmit={handleReviewSubmit} className="space-y-4">
                                                {/* রেটিং সিলেক্ট */}
                                                <div>
                                                    <label className="text-xs text-stone-500 mb-2 block">Your Rating</label>
                                                    <div className="flex gap-1">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <button
                                                                key={star}
                                                                type="button"
                                                                onClick={() => setNewReview({ ...newReview, rating: star })}
                                                                className="focus:outline-none"
                                                            >
                                                                <Star size={24} className={star <= newReview.rating ? "fill-[#c8a951] text-[#c8a951]" : "text-stone-600"} />
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="Your Name"
                                                        value={newReview.name}
                                                        onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-4 text-white text-sm focus:outline-none focus:border-[#c8a951]"
                                                    />
                                                </div>
                                                <div>
                                                    <textarea
                                                        required
                                                        rows={4}
                                                        placeholder="Your Review..."
                                                        value={newReview.comment}
                                                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-4 text-white text-sm focus:outline-none focus:border-[#c8a951] resize-none"
                                                    ></textarea>
                                                </div>
                                                <button type="submit" className="w-full bg-[#c8a951] text-black font-bold uppercase tracking-wider text-xs py-3 rounded-lg hover:bg-white transition-colors">
                                                    Submit Review
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* রিলেটেড প্রোডাক্ট */}
                <div>
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl md:text-3xl font-black text-white">You Might Also Like</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {RELATED_PRODUCTS.map((item) => (
                            <Link href={`/product/${item.id}`} key={item.id} className="group block">
                                <div className="relative h-64 rounded-2xl overflow-hidden bg-[#121212] border border-white/5 mb-4">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                </div>
                                <h3 className="text-white font-bold text-lg group-hover:text-[#c8a951] transition-colors">{item.name}</h3>
                                <p className="text-[#c8a951] font-black">{item.price}</p>
                            </Link>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}