import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mokas Malang — Jual Beli Mobil Bekas Terpercaya di Malang",
  description: "Platform marketplace jual beli mobil bekas terpercaya dan termurah di Malang Raya. Temukan berbagai pilihan mokas murah Malang dengan kualitas terbaik.",
  keywords: ["Jual Beli Mobil Bekas Malang", "Mokas Murah Malang", "Mobil Bekas Malang Raya", "Showroom Mobil Malang", "Marketplace Mobil Malang"],
};

import { createClient } from '@/lib/supabase/server';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const isAdmin = session?.user?.email === 'chusniarin12@gmail.com'

  return (
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.className} min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 pb-16 md:pb-0`}>
        <Navbar />
        <main className="flex-grow">{children}</main>
        <BottomNav isAdmin={isAdmin} />
      </body>
    </html>
  );
}
