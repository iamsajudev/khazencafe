import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/ui/CartDrawer";
import QuickViewModal from "@/components/ui/QuickViewModal";
import AuthHydration from "@/components/AuthHydration";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthHydration>
        <Navbar />
        <CartDrawer />
        <QuickViewModal />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </AuthHydration>
    </>
  );
}