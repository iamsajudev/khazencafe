"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Star,
  Plus,
  Heart,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickViewStore } from "@/store/useQuickViewStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ApiVariant {
  id?: number;
  sku?: string;
  regular_price_minor?: number | string | null;
  sale_price_minor?: number | string | null;
  effective_price_minor?: number | string | null;
  in_stock?: boolean;
  image_url?: string | null;
}

interface ApiProduct {
  id: number;
  name: string;
  slug: string;
  short_description: string | null;
  price_display: string | null;
  variants: ApiVariant[];
  primary_image: string | null;
  primary_category_id: number | null;
  category_slug?: string | null;
  brand_id?: number | null;
  brand?: { id?: number; slug?: string; name?: string } | null;
  badges: string[];
}

interface FilterItem {
  id: number;
  name: string;
  slug: string;
}

interface FilterSidebarProps {
  categories: FilterItem[];
  brands: FilterItem[];
  selectedCategory: number | null;
  setSelectedCategory: (id: number | null) => void;
  selectedBrand: number | null;
  setSelectedBrand: (id: number | null) => void;
  priceRange: { min: number; max: number };
  setPriceRange: (range: { min: number; max: number }) => void;
  clearFilters: () => void;
}

function scrollPageToTopSmooth(duration = 700) {
  if (typeof window === "undefined") return;

  const w = window as Window & {
    lenis?: { scrollTo?: (top: number, options?: { duration?: number }) => void };
    __lenis?: { scrollTo?: (top: number, options?: { duration?: number }) => void };
  };
  const lenisInstance = w.lenis || w.__lenis;

  if (lenisInstance && typeof lenisInstance.scrollTo === "function") {
    lenisInstance.scrollTo(0, { duration: duration / 1000 });
  }

  const scrollingEl = (document.scrollingElement ||
    document.documentElement) as HTMLElement;
  const startY =
    window.scrollY || scrollingEl.scrollTop || document.body.scrollTop || 0;

  if (startY <= 2) return;

  const startTime = performance.now();
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  const animate = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const nextY = Math.round(startY * (1 - easeOutCubic(progress)));

    window.scrollTo(0, nextY);
    scrollingEl.scrollTop = nextY;
    document.body.scrollTop = nextY;

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      ScrollTrigger.refresh();
    }
  };

  requestAnimationFrame(animate);
}

const FilterSidebar = ({
  categories,
  brands,
  selectedCategory,
  setSelectedCategory,
  selectedBrand,
  setSelectedBrand,
  priceRange,
  setPriceRange,
  clearFilters,
}: FilterSidebarProps) => (
  <div className="space-y-8">
    <div className="flex items-center justify-between">
      <h3 className="text-stone-900 dark:text-white font-black text-lg uppercase tracking-wider">
        Filters
      </h3>
      <button
        type="button"
        data-no-loader
        onClick={clearFilters}
        className="text-xs font-semibold text-[#b87328] dark:text-[#ce893b] hover:underline cursor-pointer"
      >
        Clear All
      </button>
    </div>

    {/* ক্যাটাগরি */}
    <div>
      <h4 className="text-stone-900 dark:text-white font-bold text-sm uppercase tracking-wider mb-3 border-b border-stone-200 dark:border-white/10 pb-2">
        Category
      </h4>
      <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="radio"
            name="category"
            checked={selectedCategory === null}
            onChange={() => setSelectedCategory(null)}
            className="w-4 h-4 accent-[#ce893b] cursor-pointer"
          />
          <span
            className={`text-sm ${selectedCategory === null
              ? "text-[#b87328] dark:text-[#ce893b] font-bold"
              : "text-stone-600 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white"
              }`}
          >
            All Categories
          </span>
        </label>
        {categories.map((cat) => (
          <label
            key={cat.id}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <input
              type="radio"
              name="category"
              checked={selectedCategory === cat.id}
              onChange={() => setSelectedCategory(cat.id)}
              className="w-4 h-4 accent-[#ce893b] cursor-pointer"
            />
            <span
              className={`text-sm ${selectedCategory === cat.id
                ? "text-[#b87328] dark:text-[#ce893b] font-bold"
                : "text-stone-600 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white"
                }`}
            >
              {cat.name}
            </span>
          </label>
        ))}
      </div>
    </div>

    {/* ব্র্যান্ড */}
    {brands.length > 0 && (
      <div>
        <h4 className="text-stone-900 dark:text-white font-bold text-sm uppercase tracking-wider mb-3 border-b border-stone-200 dark:border-white/10 pb-2">
          Brand
        </h4>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="radio"
              name="brand"
              checked={selectedBrand === null}
              onChange={() => setSelectedBrand(null)}
              className="w-4 h-4 accent-[#ce893b] cursor-pointer"
            />
            <span
              className={`text-sm ${selectedBrand === null
                ? "text-[#b87328] dark:text-[#ce893b] font-bold"
                : "text-stone-600 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white"
                }`}
            >
              All Brands
            </span>
          </label>
          {brands.map((brand) => (
            <label
              key={brand.id}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="radio"
                name="brand"
                checked={selectedBrand === brand.id}
                onChange={() => setSelectedBrand(brand.id)}
                className="w-4 h-4 accent-[#ce893b] cursor-pointer"
              />
              <span
                className={`text-sm ${selectedBrand === brand.id
                  ? "text-[#b87328] dark:text-[#ce893b] font-bold"
                  : "text-stone-600 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white"
                  }`}
              >
                {brand.name}
              </span>
            </label>
          ))}
        </div>
      </div>
    )}

    {/* প্রাইস */}
    <div>
      <h4 className="text-stone-900 dark:text-white font-bold text-sm uppercase tracking-wider mb-3 border-b border-stone-200 dark:border-white/10 pb-2">
        Price Range
      </h4>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            value={priceRange.min}
            onChange={(e) =>
              setPriceRange({
                ...priceRange,
                min: Math.max(0, Number(e.target.value) || 0),
              })
            }
            placeholder="Min"
            aria-label="Minimum price"
            className="w-1/2 bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-lg py-2 px-3 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
          />
          <span className="text-stone-400 dark:text-stone-500">-</span>
          <input
            type="number"
            min={0}
            value={priceRange.max}
            onChange={(e) =>
              setPriceRange({
                ...priceRange,
                max: Math.max(0, Number(e.target.value) || 0),
              })
            }
            placeholder="Max"
            aria-label="Maximum price"
            className="w-1/2 bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-lg py-2 px-3 text-stone-900 dark:text-white text-sm focus:outline-none focus:border-[#ce893b]"
          />
        </div>
      </div>
    </div>
  </div>
);

export default function ShopPageComponent() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isPageSwitching, setIsPageSwitching] = useState(false);
  const [error, setError] = useState("");

  // ফিল্টার স্টেট
  const [categories, setCategories] = useState<FilterItem[]>([]);
  const [brands, setBrands] = useState<FilterItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<number | null>(null);
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
    min: 0,
    max: 1000,
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // পেজিনেশন স্টেট
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const gridRef = useRef<HTMLDivElement>(null);

  const { addToCart, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, wishlistItems } =
    useWishlistStore();
  const { openQuickView } = useQuickViewStore();

  const hasActiveFilter =
    selectedCategory !== null ||
    selectedBrand !== null ||
    searchQuery.trim() !== "";

  // ক্যাটাগরি এবং ব্র্যান্ড লোড + ?category= query sync
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          fetch("/api/storefront/categories"),
          fetch("/api/storefront/brands"),
        ]);
        const catData = catRes.ok ? await catRes.json() : [];
        const brandData = brandRes.ok ? await brandRes.json() : [];
        const catList: FilterItem[] = catData.data || catData || [];
        const brandList: FilterItem[] = brandData.data || brandData || [];

        setCategories(catList);
        setBrands(brandList);

        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const categoryParam = params.get("category")?.trim().toLowerCase();
          if (categoryParam && catList.length > 0) {
            const matched = catList.find(
              (c) =>
                String(c.id) === categoryParam ||
                c.slug?.toLowerCase() === categoryParam ||
                c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === categoryParam
            );
            if (matched) {
              setSelectedCategory(Number(matched.id));
            }
          }
        }
      } catch (err) {
        console.error("Failed to load filters:", err);
      }
    };
    fetchFilters();
  }, []);

  const fetchProducts = useCallback(
    async (page: number, useAllPages: boolean, isPagination = false) => {
      try {
        if (isPagination) setIsPageSwitching(true);
        else setIsLoading(true);
        setError("");

        const endpoint = useAllPages
          ? "/api/products?all=true"
          : `/api/products?page=${page}`;
        const response = await fetch(endpoint);

        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();

        let newProducts: ApiProduct[] = [];
        if (Array.isArray(data)) {
          newProducts = data;
        } else if (data && Array.isArray(data.data)) {
          newProducts = data.data;
        } else {
          throw new Error("Invalid product data format");
        }

        setProducts(newProducts);

        if (useAllPages) {
          setLastPage(1);
          setTotalProducts(newProducts.length);
        } else if (data?.meta) {
          setLastPage(data.meta.last_page || 1);
          setTotalProducts(data.meta.total || newProducts.length);
        } else if (data?.last_page) {
          setLastPage(data.last_page);
          setTotalProducts(data.total || newProducts.length);
        } else {
          setLastPage(1);
          setTotalProducts(newProducts.length);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load products.");
      } finally {
        setIsLoading(false);
        setIsPageSwitching(false);
      }
    },
    []
  );

  // প্রোডাক্ট লোড
  useEffect(() => {
    void Promise.resolve().then(() =>
      fetchProducts(
        currentPage,
        hasActiveFilter,
        currentPage > 1 && !hasActiveFilter
      )
    );
  }, [currentPage, hasActiveFilter, fetchProducts]);

  const getPriceNum = useCallback((item: ApiProduct) => {
    const v = item.variants?.[0];
    if (v) {
      const raw = v.effective_price_minor ?? v.regular_price_minor;
      if (raw !== null && raw !== undefined && raw !== "") {
        const parsed = Number(raw);
        if (!Number.isNaN(parsed)) return parsed;
      }
    }
    if (item.price_display) {
      const cleaned = parseFloat(
        String(item.price_display).replace(/[^0-9.]/g, "")
      );
      if (!Number.isNaN(cleaned)) return cleaned;
    }
    return 0;
  }, []);

  const formatPrice = useCallback(
    (item: ApiProduct) => `$${getPriceNum(item).toFixed(2)}`,
    [getPriceNum]
  );

  // ফিল্টার লজিক
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const selectedCat =
      selectedCategory !== null
        ? categories.find((c) => Number(c.id) === Number(selectedCategory))
        : null;
    const selectedBr =
      selectedBrand !== null
        ? brands.find((b) => Number(b.id) === Number(selectedBrand))
        : null;

    return products.filter((item) => {
      const matchesSearch = !q || item.name.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === null ||
        Number(item.primary_category_id) === Number(selectedCategory) ||
        (Boolean(selectedCat?.slug) &&
          item.category_slug?.toLowerCase() === selectedCat?.slug?.toLowerCase());

      const matchesBrand =
        selectedBrand === null ||
        Number(item.brand_id) === Number(selectedBrand) ||
        Number(item.brand?.id) === Number(selectedBrand) ||
        (Boolean(selectedBr?.slug) &&
          item.brand?.slug?.toLowerCase() === selectedBr?.slug?.toLowerCase());

      const priceNum = getPriceNum(item);
      const matchesPrice =
        priceNum >= priceRange.min && priceNum <= priceRange.max;

      return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    });
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedBrand,
    priceRange,
    categories,
    brands,
    getPriceNum,
  ]);

  useEffect(() => {
    if (isLoading) return;
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [isLoading, filteredProducts.length]);

  // GSAP অ্যানিমেশন
  useGSAP(
    () => {
      if (filteredProducts.length === 0 || isPageSwitching) return;

      gsap.fromTo(
        ".shop-card",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: { amount: 0.25, from: "start" },
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    },
    {
      dependencies: [filteredProducts, currentPage, isPageSwitching],
      scope: gridRef,
    }
  );

  // Pagination এবং সব ফিল্টার পরিবর্তনে smooth top scroll
  const handlePageChange = (page: number) => {
    if (page < 1 || page > lastPage || page === currentPage || isPageSwitching)
      return;

    scrollPageToTopSmooth(700);
    setCurrentPage(page);
  };

  const handleCategoryChange = useCallback((id: number | null) => {
    setSelectedCategory(id);
    setCurrentPage(1);
    scrollPageToTopSmooth(700);
  }, []);

  const handleBrandChange = useCallback((id: number | null) => {
    setSelectedBrand(id);
    setCurrentPage(1);
    scrollPageToTopSmooth(700);
  }, []);

  const handlePriceRangeChange = useCallback(
    (range: { min: number; max: number }) => {
      setPriceRange(range);
      setCurrentPage(1);
      scrollPageToTopSmooth(700);
    },
    []
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
    scrollPageToTopSmooth(700);
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedCategory(null);
    setSelectedBrand(null);
    setPriceRange({ min: 0, max: 1000 });
    setSearchQuery("");
    setCurrentPage(1);
    scrollPageToTopSmooth(700);
  }, []);

  const isInWishlist = (id: number) =>
    wishlistItems.some((item) => item.id === id);

  const getImage = (item: ApiProduct) => {
    return (
      item.primary_image ||
      item.variants?.[0]?.image_url ||
      "https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop"
    );
  };

  const getTag = (item: ApiProduct) => {
    if (item.badges && item.badges.length > 0) return item.badges[0];
    return "New";
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    const end = Math.min(lastPage, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] dark:bg-[#0a0a0a] text-stone-900 dark:text-white pb-24 transition-colors duration-300">
      <PageHeader
        title="Shop Collection"
        subtitle="Bring the Khazen Cafe experience home with our premium beans, gear, and merchandise."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        bgImage="https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=1920&auto=format&fit=crop"
      />

      <div className="max-w-[1400px] mx-auto px-4 md:px-8 mt-12">
        {/* মোবাইল ফিল্টার বাটন */}
        <div className="lg:hidden mb-6">
          <button
            type="button"
            data-no-loader
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-2 bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 px-5 py-3 rounded-xl text-stone-900 dark:text-white text-sm font-bold w-full justify-center cursor-pointer shadow-xs dark:shadow-none"
          >
            <Filter size={18} /> Filters &amp; Search
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* সাইডবার (ডেস্কটপ) */}
          <aside className="hidden lg:block">
            <div className="bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/5 rounded-2xl p-6 sticky top-28 shadow-xs dark:shadow-none transition-colors duration-300">
              <FilterSidebar
                categories={categories}
                brands={brands}
                selectedCategory={selectedCategory}
                setSelectedCategory={handleCategoryChange}
                selectedBrand={selectedBrand}
                setSelectedBrand={handleBrandChange}
                priceRange={priceRange}
                setPriceRange={handlePriceRangeChange}
                clearFilters={clearFilters}
              />
            </div>
          </aside>

          {/* মেইন কন্টেন্ট */}
          <main className="lg:col-span-3">
            {/* সার্চ বার */}
            <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-8 bg-white dark:bg-[#121212] p-4 rounded-2xl border border-stone-200 dark:border-white/5 shadow-xs dark:shadow-none transition-colors duration-300">
              <div className="flex flex-wrap justify-center gap-2 w-full lg:w-auto">
                <p className="text-sm text-stone-600 dark:text-stone-400 flex items-center gap-2">
                  Showing{" "}
                  <span className="text-[#b87328] dark:text-[#ce893b] font-bold">
                    {filteredProducts.length}
                  </span>{" "}
                  of{" "}
                  <span className="text-[#b87328] dark:text-[#ce893b] font-bold">
                    {totalProducts}
                  </span>{" "}
                  products
                </p>
              </div>

              <div className="relative w-full lg:w-72">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-[#faf8f5] dark:bg-white/5 border border-stone-300 dark:border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#ce893b] transition-colors"
                />
              </div>
            </div>

            {/* লোডিং */}
            {isLoading ? (
              <div className="text-center py-24">
                <div className="w-10 h-10 border-4 border-[#ce893b] border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : error ? (
              <div className="text-center py-24">
                <p className="text-stone-600 dark:text-stone-400">{error}</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-24 bg-white dark:bg-[#121212] rounded-2xl border border-stone-200 dark:border-white/5 px-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">
                  No products found
                </h3>
                <p className="text-stone-600 dark:text-stone-400">
                  Try adjusting your filters.
                </p>
                <button
                  type="button"
                  data-no-loader
                  onClick={clearFilters}
                  className="mt-4 px-5 py-2.5 bg-[#ce893b] text-black text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-stone-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div
                  ref={gridRef}
                  className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 transition-opacity duration-300 ${isPageSwitching
                    ? "opacity-50 pointer-events-none"
                    : "opacity-100"
                    }`}
                >
                  {filteredProducts.map((item) => {
                    const img = getImage(item);
                    const price = formatPrice(item);
                    const priceNum = getPriceNum(item);
                    const tag = getTag(item);

                    return (
                      <div
                        key={item.id}
                        className="shop-card group relative bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-[#ce893b]/60 shadow-xs hover:shadow-lg dark:shadow-none transition-all duration-500 flex flex-col"
                      >
                        <div className="relative h-64 overflow-hidden bg-[#faf8f5] dark:bg-stone-900">
                          <Link
                            href={`/product/${item.slug}`}
                            className="block w-full h-full"
                          >
                            <OptimizedImage
                              fill
                              src={img}
                              alt={item.name}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                            />
                          </Link>

                          <div className="absolute top-4 left-4 bg-[#ce893b] text-black text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg z-10">
                            {tag}
                          </div>

                          <div className="absolute top-4 right-4 bg-white/90 dark:bg-black/60 backdrop-blur-md text-stone-900 dark:text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 border border-stone-200 dark:border-white/10 z-10">
                            <Star
                              size={12}
                              className="text-[#ce893b] fill-[#ce893b]"
                            />
                            4.8
                          </div>

                          <div className="absolute top-14 right-4 flex flex-col gap-2 z-20">
                            <button
                              type="button"
                              data-no-loader
                              aria-label={
                                isInWishlist(item.id)
                                  ? "Remove from wishlist"
                                  : "Add to wishlist"
                              }
                              onClick={() => {
                                if (isInWishlist(item.id))
                                  removeFromWishlist(item.id);
                                else
                                  addToWishlist({
                                    id: item.id,
                                    variantId: item.variants?.find((variant) => variant.in_stock !== false)?.id,
                                    name: item.name,
                                    category: "Shop",
                                    price: price,
                                    image: img,
                                    inStock: true,
                                  });
                              }}
                              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer shadow-md ${isInWishlist(item.id)
                                ? "bg-[#ce893b] text-black"
                                : "bg-white text-black hover:bg-[#ce893b]"
                                }`}
                            >
                              <Heart
                                size={16}
                                fill={
                                  isInWishlist(item.id) ? "currentColor" : "none"
                                }
                              />
                            </button>
                            <button
                              type="button"
                              data-no-loader
                              aria-label="Quick view"
                              onClick={() =>
                                openQuickView({
                                  id: item.id,
                                  variantId: item.variants?.find((variant) => variant.in_stock !== false)?.id,
                                  name: item.name,
                                  description:
                                    item.short_description ||
                                    "Premium quality product.",
                                  price: price,
                                  priceNum: priceNum,
                                  rating: "4.8",
                                  image: img,
                                  tag: tag,
                                })
                              }
                              className="w-10 h-10 rounded-full bg-white text-black hover:bg-[#ce893b] flex items-center justify-center transition-all duration-500 delay-75 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 cursor-pointer shadow-md"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>

                        <div className="p-6 flex flex-col flex-grow">
                          <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-2 group-hover:text-[#b87328] dark:group-hover:text-[#ce893b] transition-colors">
                            <Link href={`/product/${item.slug}`}>
                              {item.name}
                            </Link>
                          </h3>
                          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-4 flex-grow line-clamp-2">
                            {item.short_description ||
                              "Premium quality product."}
                          </p>

                          <div className="flex items-center justify-between mt-auto pt-4 border-t border-stone-200 dark:border-white/10">
                            <span className="text-xl font-black text-stone-900 dark:text-white">
                              {price}
                            </span>
                            <button
                              type="button"
                              data-no-loader
                              aria-label="Add to cart"
                              onClick={() => {
                                addToCart({
                                  id: item.id,
                                  variantId: item.variants?.find((variant) => variant.in_stock !== false)?.id,
                                  name: item.name,
                                  price: priceNum,
                                  image: img,
                                });
                                openCart();
                              }}
                              className="w-10 h-10 rounded-lg bg-[#ce893b]/15 dark:bg-[#ce893b]/10 text-[#b87328] dark:text-[#ce893b] hover:bg-[#ce893b] hover:text-black flex items-center justify-center transition-all duration-300 cursor-pointer"
                            >
                              <Plus size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* পেজিনেশন */}
                {lastPage > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-16 pt-8 border-t border-stone-200 dark:border-white/10">
                    <button
                      type="button"
                      data-no-loader
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1 || isPageSwitching}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${currentPage === 1 || isPageSwitching
                        ? "text-stone-400 dark:text-stone-600 cursor-not-allowed bg-stone-100 dark:bg-white/5"
                        : "text-stone-900 dark:text-white bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] cursor-pointer"
                        }`}
                    >
                      <ChevronLeft size={16} /> Prev
                    </button>

                    {getPageNumbers().map((pageNum) => (
                      <button
                        type="button"
                        data-no-loader
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        disabled={isPageSwitching}
                        className={`w-10 h-10 rounded-lg text-sm font-bold transition-all cursor-pointer ${currentPage === pageNum
                          ? "bg-[#ce893b] text-black"
                          : "text-stone-900 dark:text-white bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b]"
                          }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      data-no-loader
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === lastPage || isPageSwitching}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${currentPage === lastPage || isPageSwitching
                        ? "text-stone-400 dark:text-stone-600 cursor-not-allowed bg-stone-100 dark:bg-white/5"
                        : "text-stone-900 dark:text-white bg-white dark:bg-[#121212] border border-stone-200 dark:border-white/10 hover:border-[#ce893b] hover:text-[#b87328] dark:hover:text-[#ce893b] cursor-pointer"
                        }`}
                    >
                      Next <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* মোবাইল ফিল্টার মডাল */}
      {isFilterOpen && (
        <div data-no-loader className="fixed inset-0 z-[110] lg:hidden">
          <div
            className="absolute inset-0 bg-stone-950/60 dark:bg-black/70 backdrop-blur-sm"
            onClick={() => setIsFilterOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-80 max-w-full bg-white dark:bg-[#0a0a0a] border-l border-stone-200 dark:border-white/10 p-6 overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-stone-900 dark:text-white font-black text-lg">
                Filters
              </h2>
              <button
                type="button"
                data-no-loader
                onClick={() => setIsFilterOpen(false)}
                aria-label="Close filters"
                className="text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>
            <FilterSidebar
              categories={categories}
              brands={brands}
              selectedCategory={selectedCategory}
              setSelectedCategory={handleCategoryChange}
              selectedBrand={selectedBrand}
              setSelectedBrand={handleBrandChange}
              priceRange={priceRange}
              setPriceRange={handlePriceRangeChange}
              clearFilters={clearFilters}
            />
            <button
              type="button"
              data-no-loader
              onClick={() => setIsFilterOpen(false)}
              className="w-full mt-8 bg-[#ce893b] text-black font-bold py-3 rounded-xl cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}