import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "CJ Academy — Hệ thống Quản lý Đào tạo Nội bộ (LMS)",
  description: "Hệ thống Quản lý Đào tạo Nội bộ (LMS) dành cho đội ngũ CJ Foods Việt Nam",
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
