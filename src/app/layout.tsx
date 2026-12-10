import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "CJ Academy — Hệ thống Đào tạo Nội bộ",
  description: "Nền tảng LMS nội bộ phong cách Coursera dành cho team CJ Academy",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }

  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col bg-[#F8FAFC] font-sans text-slate-900 antialiased">
        <Navbar user={user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
