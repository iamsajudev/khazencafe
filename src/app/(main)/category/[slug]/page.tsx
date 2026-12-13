import CategoryProductsComponent from "@/components/page/CategoryProductsComponent";


export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryProductsComponent slug={slug} />;
}