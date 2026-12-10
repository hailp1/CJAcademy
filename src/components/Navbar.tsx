"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { GraduationCap, BookOpen, BarChart3, LogOut, UserCircle2 } from "lucide-react";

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

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#0F2942] text-white shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-[#0F2942]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-bold text-white">CJ Academy</span>
              <span className="block text-[11px] font-normal text-slate-300">Internal Learning Platform</span>
            </div>
          </Link>

          {user && (
            <nav className="hidden items-center gap-1 md:flex">
              <Link
                href="/"
                className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition ${
                  pathname === "/" || pathname.startsWith("/courses")
                    ? "bg-white/15 text-white"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Thư viện Khoá học
              </Link>
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition ${
                    pathname.startsWith("/admin")
                      ? "bg-amber-500 text-[#0F2942]"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  <BarChart3 className="h-4 w-4" />
                  Quản trị & Tracking
                </Link>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs sm:flex">
                <UserCircle2 className="h-4 w-4 text-amber-400" />
                <span className="font-medium text-white">{user.name}</span>
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                  {user.role === "ADMIN" ? "ADMIN" : user.department}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-amber-500 px-4 py-1.5 text-sm font-semibold text-[#0F2942] transition hover:bg-amber-400"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
