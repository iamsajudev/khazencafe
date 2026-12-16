import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollToTop from "@/components/ui/ScrollToTop";
import RouteLoader from "@/components/ui/RouteLoader";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Khazen Cafe | Premium Coffee & Pastries",
  description: "Experience the best coffee in town.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-white text-stone-900 dark:bg-[#0a0a0a] dark:text-stone-100 antialiased transition-colors duration-300`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SmoothScroll>
            <RouteLoader />
            <ScrollToTop />
            {children}
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}