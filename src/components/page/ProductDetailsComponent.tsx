"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Minus, Plus, ShoppingBag, Heart, ShieldCheck, Truck, RotateCcw, ThumbsUp, CheckCircle2, Zap, Eye, ArrowRight } from "lucide-react";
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
    // একাধিক ইমেজের অ্যারে
    images: [
        "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop",
    ],
    features: ["100% Arabica Beans", "Medium Roast", "Notes: Chocolate, Citrus, Jasmine", "Weight: 500g"],
};

const INITIAL_REVIEWS = [
    { id: 1, name: "Sarah J.", rating: 5, date: "2 days ago", comment: "Absolutely love these beans! The flavor is rich and smooth. Will definitely buy again.", verified: true },
    { id: 2, name: "Michael C.", rating: 4, date: "1 week ago", comment: "Great quality beans, but I prefer a slightly darker roast. Still, a solid choice.", verified: true },
];

const RELATED_PRODUCTS = [
    { id: 102, name: "Handcrafted Syrups", price: "$12.00", priceNum: 12.00, image: "https://images.unsplash.com/photo-1596484552993-9d1fb20a9a2d?q=80&w=800&auto=format&fit=crop" },
    { id: 103, name: "Signature Mugs", price: "$25.00", priceNum: 25.00, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop" },
    { id: 104, name: "Brewing Gear", price: "$45.00", priceNum: 45.00, image: "https://images.unsplash.com/photo-1610889556528-9a770e32642f?q=80&w=800&auto=format&fit=crop" },
    { id: 105, name: "Ceramic Pour-Over", price: "$28.00", priceNum: 28.00, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop" },
];

export default function ProductDetailsComponent() {
    const router = useRouter();
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description");
    const [reviews, setReviews] = useState(INITIAL_REVIEWS);
    const [newReview, setNewReview] = useState({ name: "", comment: "", rating: 5 });
    const [reviewSubmitted, setReviewSubmitted] = useState(false);

    // মেইন ইমেজের স্টেট
    const [mainImage, setMainImage] = useState(PRODUCT.images[0]);

    const { addToCart, openCart } = useCartStore();
    const { addToWishlist, removeFromWishlist, wishlistItems } = useWishlistStore();

    const isInWishlist = wishlistItems.some((item) => item.id === PRODUCT.id);

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({ id: PRODUCT.id, name: PRODUCT.name, price: PRODUCT.priceNum, image: PRODUCT.images[0] });
        }
        openCart();
    };

    const handleBuyNow = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart({ id: PRODUCT.id, name: PRODUCT.name, price: PRODUCT.priceNum, image: PRODUCT.images[0] });
        }
        router.push('/checkout');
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

            <div className="max-w-[1300px] mx-auto mt-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">

                    {/* বাম দিক: ইমেজ গ্যালারি */}
                    <div className="flex flex-col gap-4">
                        {/* মেইন বড় ইমেজ */}
                        <div className="relative h-[400px] md:h-[600px] rounded-3xl overflow-hidden border border-white/10 group">
                            <img
                                src={mainImage}
                                alt={PRODUCT.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute top-6 left-6 bg-[#ce893b] text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider z-10">
                                {PRODUCT.category}
                            </div>
                        </div>

                        {/* থাম্বনেইল ইমেজ */}
                        <div className="grid grid-cols-4 gap-3">
                            {PRODUCT.images.map((img, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setMainImage(img)}
                                    className={`relative h-24 rounded-xl overflow-hidden border-2 transition-all duration-300 ${mainImage === img ? "border-[#ce893b]" : "border-transparent hover:border-white/30 opacity-70 hover:opacity-100"
                                        }`}
                                >
                                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ডান দিক: বিস্তারিত */}
                    <div className="flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={16} className="fill-[#ce893b] text-[#ce893b]" />
                                ))}
                            </div>
                            <span className="text-stone-400 text-sm">({PRODUCT.reviewsCount} reviews)</span>
                        </div>

                        <h1 className="text-4xl md:text-5xl font-black text-white mb-4">{PRODUCT.name}</h1>
                        <p className="text-3xl font-black text-[#ce893b] mb-6">{PRODUCT.price}</p>

                        <p className="text-stone-400 leading-relaxed mb-8">{PRODUCT.description}</p>

                        <div className="grid grid-cols-2 gap-3 mb-8">
                            {PRODUCT.features.map((feat, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm text-stone-300">
                                    <ShieldCheck size={16} className="text-[#ce893b]" /> {feat}
                                </div>
                            ))}
                        </div>

                        {/* ১ম সারি: Quantity + Total + Wishlist */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
                            <div className="flex items-center justify-between gap-4 bg-white/5 rounded-xl px-4 py-3 border border-white/10 flex-1">
                                <div className="flex items-center gap-4">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-stone-400 hover:text-white transition-colors">
                                        <Minus size={16} />
                                    </button>
                                    <span className="text-white font-bold w-6 text-center">{quantity}</span>
                                    <button onClick={() => setQuantity(quantity + 1)} className="text-stone-400 hover:text-white transition-colors">
                                        <Plus size={16} />
                                    </button>
                                </div>
                                <span className="text-sm text-stone-400 whitespace-nowrap">
                                    Total: <span className="text-white font-bold">${(PRODUCT.priceNum * quantity).toFixed(2)}</span>
                                </span>
                            </div>

                            <button
                                onClick={() => {
                                    if (isInWishlist) removeFromWishlist(PRODUCT.id);
                                    else addToWishlist({ ...PRODUCT, image: PRODUCT.images[0], inStock: true });
                                }}
                                className={`flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider border transition-colors whitespace-nowrap ${isInWishlist
                                    ? "border-[#ce893b] text-[#ce893b] bg-[#ce893b]/10"
                                    : "border-white/20 text-white hover:border-[#ce893b] hover:text-[#ce893b]"
                                    }`}
                            >
                                <Heart size={18} fill={isInWishlist ? "currentColor" : "none"} />
                                {isInWishlist ? "Remove" : "Wishlist"}
                            </button>
                        </div>

                        {/* ২য় সারি: Add to Cart + Buy Now */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-6">
                            <button
                                onClick={handleAddToCart}
                                className="flex-1 flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white font-bold uppercase tracking-wider text-sm py-4 rounded-xl hover:bg-white/10 transition-colors"
                            >
                                <ShoppingBag size={18} /> Add to Cart
                            </button>
                            <button
                                onClick={handleBuyNow}
                                className="flex-1 flex items-center justify-center gap-2 bg-[#ce893b] text-black font-bold uppercase tracking-wider text-sm py-4 rounded-xl hover:bg-white transition-colors"
                            >
                                <Zap size={18} /> Buy Now
                            </button>
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/10 grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 text-sm text-stone-400"><Truck size={18} className="text-[#ce893b]" /> Free Shipping over $50</div>
                            <div className="flex items-center gap-3 text-sm text-stone-400"><RotateCcw size={18} className="text-[#ce893b]" /> 30 Days Return Policy</div>
                        </div>
                    </div>
                </div>

                {/* ট্যাব সেকশন */}
                <div className="mb-20">
                    <div className="flex border-b border-white/10 mb-8 overflow-x-auto">
                        {["description", "details", "reviews"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-8 py-4 text-sm font-bold uppercase tracking-wider capitalize transition-colors border-b-2 whitespace-nowrap ${activeTab === tab ? "border-[#ce893b] text-[#ce893b]" : "border-transparent text-stone-500 hover:text-white"
                                    }`}
                            >
                                {tab} {tab === "reviews" && `(${reviews.length})`}
                            </button>
                        ))}
                    </div>

                    <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 md:p-8">
                        {activeTab === "description" && (
                            <div className="space-y-4 text-stone-400 leading-relaxed">
                                <p>{PRODUCT.description}</p>
                                <p>{PRODUCT.details}</p>
                            </div>
                        )}

                        {activeTab === "details" && (
                            <ul className="space-y-4">
                                {PRODUCT.features.map((feat, idx) => (
                                    <li key={idx} className="flex items-center gap-3 text-stone-300 border-b border-white/5 pb-3 last:border-0">
                                        <div className="w-2 h-2 rounded-full bg-[#ce893b]" /> {feat}
                                    </li>
                                ))}
                            </ul>
                        )}

                        {activeTab === "reviews" && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                <div className="lg:col-span-2 space-y-6">
                                    {reviews.map((review) => (
                                        <div key={review.id} className="bg-[#0a0a0a] border border-white/5 p-6 rounded-xl">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-[#ce893b]/20 flex items-center justify-center text-[#ce893b] font-bold">
                                                        {review.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-white font-bold text-sm flex items-center gap-2">
                                                            {review.name}
                                                            {review.verified && (
                                                                <span title="Verified Purchase">
                                                                    <CheckCircle2 size={12} className="text-[#ce893b]" />
                                                                </span>
                                                            )}
                                                        </h4>
                                                        <p className="text-stone-500 text-xs">{review.date}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={12} className={i < review.rating ? "fill-[#ce893b] text-[#ce893b]" : "text-stone-600"} />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-stone-400 text-sm leading-relaxed">{review.comment}</p>
                                            <button className="mt-4 flex items-center gap-2 text-xs text-stone-500 hover:text-[#ce893b] transition-colors">
                                                <ThumbsUp size={14} /> Helpful
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="lg:col-span-1">
                                    <div className="bg-[#0a0a0a] border border-white/10 p-6 rounded-xl sticky top-24">
                                        <h3 className="text-lg font-bold text-white mb-4">Write a Review</h3>
                                        {reviewSubmitted ? (
                                            <div className="text-center py-8">
                                                <CheckCircle2 size={40} className="text-[#ce893b] mx-auto mb-3" />
                                                <p className="text-white font-bold">Thank you!</p>
                                                <p className="text-stone-400 text-sm">Your review has been submitted.</p>
                                            </div>
                                        ) : (
                                            <form onSubmit={handleReviewSubmit} className="space-y-4">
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
                                                                <Star size={24} className={star <= newReview.rating ? "fill-[#ce893b] text-[#ce893b]" : "text-stone-600"} />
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
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b]"
                                                    />
                                                </div>
                                                <div>
                                                    <textarea
                                                        required
                                                        rows={4}
                                                        placeholder="Your Review..."
                                                        value={newReview.comment}
                                                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-4 text-white text-sm focus:outline-none focus:border-[#ce893b] resize-none"
                                                    ></textarea>
                                                </div>
                                                <button type="submit" className="w-full bg-[#ce893b] text-black font-bold uppercase tracking-wider text-xs py-3 rounded-lg hover:bg-white transition-colors">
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
                    <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
                        <h2 className="text-2xl md:text-3xl font-black text-white">You Might Also Like</h2>
                        <Link href="/shop" className="text-sm font-bold text-[#c8a951] hover:text-white transition-colors flex items-center gap-1">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {RELATED_PRODUCTS.map((item) => (
                            <Link
                                href={`/product/${item.id}`}
                                key={item.id}
                                className="group relative bg-[#121212] border border-white/5 rounded-2xl overflow-hidden hover:border-[#c8a951]/40 transition-all duration-300 flex flex-col cursor-pointer"
                            >
                                {/* ইমেজ */}
                                <div className="relative h-60 overflow-hidden bg-[#0a0a0a]">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />

                                    {/* হোভার অ্যাকশন (Wishlist & Quick View) */}
                                    <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                if (wishlistItems.some((w) => w.id === item.id)) {
                                                    removeFromWishlist(item.id);
                                                } else {
                                                    addToWishlist({
                                                        id: item.id,
                                                        name: item.name,
                                                        category: "Beans",
                                                        price: item.price,
                                                        image: item.image,
                                                        inStock: true,
                                                    });
                                                }
                                            }}
                                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 ${wishlistItems.some((w) => w.id === item.id)
                                                ? "bg-[#c8a951] text-black"
                                                : "bg-white text-black hover:bg-[#c8a951]"
                                                }`}
                                            title="Add to Wishlist"
                                        >
                                            <Heart size={16} fill={wishlistItems.some((w) => w.id === item.id) ? "currentColor" : "none"} />
                                        </button>
                                    </div>
                                </div>

                                {/* কন্টেন্ট */}
                                <div className="p-5 flex flex-col flex-grow">
                                    <h3 className="text-white font-bold text-lg mb-1 group-hover:text-[#c8a951] transition-colors line-clamp-1">
                                        {item.name}
                                    </h3>

                                    <p className="text-stone-500 text-xs mb-3">Beans & Grounds</p>

                                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
                                        <span className="text-xl font-black text-white">{item.price}</span>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                addToCart({
                                                    id: item.id,
                                                    name: item.name,
                                                    price: item.priceNum,
                                                    image: item.image,
                                                });
                                                openCart();
                                            }}
                                            className="w-8 h-8 rounded-lg bg-[#c8a951]/10 text-[#c8a951] hover:bg-[#c8a951] hover:text-black flex items-center justify-center transition-colors"
                                            title="Add to Cart"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}