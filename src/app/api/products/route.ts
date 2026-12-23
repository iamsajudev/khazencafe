import { NextResponse } from "next/server";

const API_BASE_URL = "https://admin.khazencafe.com/api/v1";
const CACHE_TTL_MS = 30000;

type JsonRecord = Record<string, unknown>;
type ProductRecord = JsonRecord & { [key: string]: unknown };
type CategoryRecord = JsonRecord & { id?: number | string; name?: string; slug?: string };

let cachedCategories: { data: CategoryRecord[]; expiresAt: number } | null = null;
let cachedAllProducts: { payload: JsonRecord; expiresAt: number } | null = null;
const cachedPageProducts = new Map<string, { payload: JsonRecord; expiresAt: number }>();

function getImageUrl(image: unknown): string | null {
    if (typeof image === "string") return image.trim() || null;
    if (typeof image === "object" && image !== null) {
        const record = image as JsonRecord;
        const url = record.url ?? record.image_url;
        return typeof url === "string" ? url.trim() || null : null;
    }
    return null;
}

function extractItems(payload: unknown): ProductRecord[] {
    if (Array.isArray(payload)) return payload;
    if (typeof payload === "object" && payload !== null) {
        const record = payload as JsonRecord;
        if (Array.isArray(record.data)) return record.data as ProductRecord[];
        if (Array.isArray(record.products)) return record.products as ProductRecord[];
    }
    return [];
}

async function safeFetchJson(url: string): Promise<unknown | null> {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);

        const res = await fetch(url, {
            headers: { Accept: "application/json" },
            cache: "no-store",
            signal: controller.signal,
        });

        clearTimeout(timeout);
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

async function getCategoriesCached(): Promise<CategoryRecord[]> {
    const now = Date.now();
    if (cachedCategories && cachedCategories.expiresAt > now) {
        return cachedCategories.data;
    }

    const json = await safeFetchJson(`${API_BASE_URL}/categories`);
    const list = extractItems(json) as CategoryRecord[];
    if (list.length > 0) {
        cachedCategories = { data: list, expiresAt: now + CACHE_TTL_MS };
    }
    return list;
}

function enrichProduct(product: ProductRecord, categories: CategoryRecord[]) {
    const category = typeof product.category === "object" && product.category !== null
        ? product.category as CategoryRecord
        : null;
    const catId =
        product.primary_category_id ??
        product.category_id ??
        category?.id ??
        null;

    const matchedCat = categories.find(
        (cat) => catId !== null && Number(cat.id) === Number(catId)
    );

    return {
        ...product,
        primary_image: getImageUrl(product.primary_image),
        variants: Array.isArray(product.variants)
            ? product.variants.map((variant) => {
                if (typeof variant !== "object" || variant === null) return variant;
                const variantRecord = variant as JsonRecord;
                return {
                    ...variantRecord,
                    image_url: getImageUrl(variantRecord.image_url),
                };
            })
            : product.variants,
        primary_category_id: catId !== null ? Number(catId) : null,
        category_slug:
            product.category_slug ?? matchedCat?.slug ?? category?.slug ?? null,
        category_name:
            product.category_name ?? matchedCat?.name ?? category?.name ?? null,
    };
}

async function fetchAllProductPages(categories: CategoryRecord[]): Promise<JsonRecord> {
    const now = Date.now();
    if (cachedAllProducts && cachedAllProducts.expiresAt > now) {
        return cachedAllProducts.payload;
    }

    const firstJson = await safeFetchJson(`${API_BASE_URL}/products?page=1`);
    if (!firstJson) {
        return {
            data: [],
            meta: { current_page: 1, last_page: 1, total: 0 },
        };
    }

    const firstItems = extractItems(firstJson);
    const firstRecord = firstJson as JsonRecord;
    const meta = typeof firstRecord.meta === "object" && firstRecord.meta !== null
        ? firstRecord.meta as JsonRecord
        : null;
    const lastPage = Math.min(
        Number(meta?.last_page || firstRecord.last_page || 1),
        20
    );

    let allItems = firstItems;
    if (lastPage > 1) {
        const pageNumbers = Array.from({ length: lastPage - 1 }, (_, i) => i + 2);
        const results = await Promise.allSettled(
            pageNumbers.map((pageNum) =>
                safeFetchJson(`${API_BASE_URL}/products?page=${pageNum}`)
            )
        );

        const extraItems = results.flatMap((r) =>
            r.status === "fulfilled" && r.value ? extractItems(r.value) : []
        );
        allItems = [...firstItems, ...extraItems];
    }

    const enrichedAll = allItems.map((product) =>
        enrichProduct(product, categories)
    );

    const payload = {
        data: enrichedAll,
        meta: {
            current_page: 1,
            last_page: 1,
            total: Number(meta?.total || enrichedAll.length),
        },
    };

    if (enrichedAll.length > 0) {
        cachedAllProducts = {
            payload,
            expiresAt: Date.now() + CACHE_TTL_MS,
        };
    }

    return payload;
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const page = searchParams.get("page") || "1";
    const fetchAll = searchParams.get("all") === "true";

    const categories = await getCategoriesCached();

    if (fetchAll) {
        const payload = await fetchAllProductPages(categories);
        return NextResponse.json(payload, { status: 200 });
    }

    const now = Date.now();
    const cachedPage = cachedPageProducts.get(page);
    if (cachedPage && cachedPage.expiresAt > now) {
        return NextResponse.json(cachedPage.payload, { status: 200 });
    }

    const prodData = await safeFetchJson(`${API_BASE_URL}/products?page=${page}`);
    if (!prodData) {
        return NextResponse.json({ data: [] }, { status: 200 });
    }

    const products = extractItems(prodData);
    const enrichedProducts = products.map((product) =>
        enrichProduct(product, categories)
    );

    const responsePayload: JsonRecord = {
        ...(prodData as JsonRecord),
        data: enrichedProducts,
    };

    if (enrichedProducts.length > 0) {
        cachedPageProducts.set(page, {
            payload: responsePayload,
            expiresAt: now + CACHE_TTL_MS,
        });
    }

    return NextResponse.json(responsePayload, { status: 200 });
}