import ProductDetailsComponent from "@/components/page/ProductDetailsComponent";


export default async function ProductDetailsPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    return <ProductDetailsComponent slug={slug} />;
}