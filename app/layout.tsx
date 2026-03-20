import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SWRConfig } from "swr";
import { Header } from "@/app/components/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Home Inventory",
  description: "Track your household inventory and manage stock",
};

function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        revalidateOnFocus: false,
        revalidateOnReconnect: true,
      }}
    >
      {children}
    </SWRConfig>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased bg-gray-100 min-h-screen`}>
        <SWRProvider>
          <Header />
          <main className="max-w-4xl mx-auto px-4 py-6">{children}</main>
        </SWRProvider>
      </body>
    </html>
  );
}
