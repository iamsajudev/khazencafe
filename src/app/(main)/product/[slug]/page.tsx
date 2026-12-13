import ProductDetailsComponent from "@/components/page/ProductDetailsComponent";


export default function ProductDetailsPage({ params }: { params: { id: string } }) {
    // বাস্তব অ্যাপে এখানে params.id দিয়ে API থেকে ডাটা ফেচ করবেন
    return <ProductDetailsComponent />;
}