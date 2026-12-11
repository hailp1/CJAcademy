"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, BookOpen, BarChart3, LogOut, ChevronDown } from "lucide-react";

interface NavbarProps {
  user: {
    name: string;
    email: string;
    role: "ADMIN" | "LEARNER";
    department: string;
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Classroom & Admin Portal use their own dedicated layouts
  if (pathname.includes("/learn") || pathname.startsWith("/admin")) {
    return null;
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .slice(-2)
        .map((s) => s[0])
        .join("")
        .toUpperCase()
    : "CJ";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Coursera-style Top Black Utility Bar */}
      <div className="bg-[#1F1F1F] text-[12px] text-slate-300">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Link href="/" className="border-b-2 border-white py-2 font-semibold text-white">
              Học viên CJ Foods
            </Link>
            <Link href="/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching" className="py-2 hover:text-white">
              Quản lý &amp; ASM
            </Link>
            {user?.role === "ADMIN" && (
              <Link href="/admin" className="py-2 font-semibold text-amber-300 hover:text-amber-200">
                Admin Tracking
              </Link>
            )}
          </div>
          <div className="hidden text-[11px] text-slate-400 sm:block">
            CJ Foods Việt Nam • Hệ thống Đào tạo Nội bộ FMCG
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Brand + Search */}
        <div className="flex flex-1 items-center gap-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <img src="/cj-logo.svg" alt="CJ Foods" className="h-9 w-auto" />
            <div className="leading-none">
              <span className="text-xl font-extrabold tracking-tight text-[#0F2942]">
                Foods <span className="text-[#0056D2]">Academy</span>
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                CJ Foods Việt Nam
              </span>
            </div>
          </Link>

          <form
            action="/"
            method="GET"
            className="hidden max-w-md flex-1 items-center rounded-full border border-slate-300 bg-slate-50 pl-4 pr-1.5 py-1 transition focus-within:border-[#0056D2] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0056D2]/15 md:flex"
          >
            <input
              type="text"
              name="q"
              placeholder="Bạn muốn học kỹ năng gì hôm nay?"
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0056D2] text-white transition hover:bg-[#00419E]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Right: Nav Links & Profile */}
        <div className="flex items-center gap-2 sm:gap-4">
          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              href="/"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                pathname === "/"
                  ? "text-[#0056D2] bg-[#F0F6FF]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Danh mục khóa học
            </Link>
            {user && (
              <Link
                href="/my-learning"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  pathname.startsWith("/my-learning")
                    ? "text-[#0056D2] bg-[#F0F6FF]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                Lộ trình &amp; Báo cáo
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  pathname.startsWith("/admin")
                    ? "text-[#0056D2] bg-[#F0F6FF]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                Quản trị & Tracking
              </Link>
            )}
          </nav>

          {user ? (
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F2942] text-xs font-bold text-white">
                {initials}
              </div>
              <div className="hidden text-left sm:block">
                <div className="flex items-center gap-1 text-xs font-bold text-slate-800">
                  {user.name}
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </div>
                <div className="text-[11px] text-slate-500">
                  {user.role === "ADMIN" ? "Quản trị viên" : user.department}
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="ml-1 rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg border border-[#0056D2] px-4 py-2 text-sm font-bold text-[#0056D2] transition hover:bg-[#F0F6FF]"
              >
                Đăng nhập
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
