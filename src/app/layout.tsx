import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ReactLenis } from "lenis/react";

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
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ReactLenis root>
            {children}
          </ReactLenis>
        </ThemeProvider>
      </body>
    </html>
  );
}