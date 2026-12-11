"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, BookOpen, BarChart3, LogOut, ChevronDown, Bell, ExternalLink, Clock } from "lucide-react";

interface NotificationItem {
  id: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  isRequired: boolean;
  dueDate: string | null;
  assignedBy: string;
  progressPct: number;
  doneLessons: number;
  totalLessons: number;
}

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
  const [notifOpen, setNotifOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);
  const exploreRef = useRef<HTMLDivElement>(null);

  const isHidden = pathname.includes("/learn") || pathname.startsWith("/admin");

  useEffect(() => {
    if (!user || isHidden) return;
    let cancelled = false;
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          if (data.notifications) setNotifications(data.notifications);
          if (typeof data.pendingApprovalsCount === "number") {
            setPendingApprovalsCount(data.pendingApprovalsCount);
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, isHidden, pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    }
    if (notifOpen || exploreOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [notifOpen, exploreOpen]);

  // Classroom & Admin Portal use their own dedicated layouts
  if (isHidden) {
    return null;
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
    window.location.href = "/login";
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
      {/* Top Portal Utility Bar */}
      <div className="bg-[#1F1F1F] text-[12px] text-slate-300">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4 overflow-x-auto whitespace-nowrap sm:gap-5">
            <Link
              href="/"
              className={`shrink-0 py-2 transition ${
                pathname === "/" || pathname.startsWith("/courses")
                  ? "border-b-2 border-white font-semibold text-white"
                  : "hover:text-white"
              }`}
            >
              Trang chủ LMS
            </Link>
            {user && (
              <Link
                href="/my-learning"
                className={`shrink-0 py-2 transition ${
                  pathname.startsWith("/my-learning")
                    ? "border-b-2 border-white font-semibold text-white"
                    : "hover:text-white"
                }`}
              >
                Lộ trình của tôi
              </Link>
            )}
            <a
              href="https://bestcj.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden shrink-0 items-center gap-1 py-2 hover:text-white sm:inline-flex"
            >
              BestCJ Hub
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="shrink-0 py-2 font-semibold text-amber-300 hover:text-amber-200"
              >
                Admin Portal
              </Link>
            )}
          </div>
          <div className="hidden text-[11px] text-slate-400 sm:block">
            CJ Foods Việt Nam • Hệ thống Đào tạo Nội bộ FMCG
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
        {/* Left: Brand + Explore Dropdown + Search */}
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
          <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <img src="/cj-logo.svg" alt="CJ Foods" className="h-7 w-auto sm:h-9" />
            <div className="leading-none">
              <span className="text-base font-extrabold tracking-tight text-[#0F2942] sm:text-xl">
                Foods <span className="text-[#0056D2]">Academy</span>
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-widest text-slate-400 sm:text-[10px]">
                CJ Foods Việt Nam
              </span>
            </div>
          </Link>

          {/* Coursera-style Khám phá Dropdown */}
          <div className="relative hidden sm:block" ref={exploreRef}>
            <button
              type="button"
              onClick={() => setExploreOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#1F1F1F] transition hover:border-[#0056D2] hover:text-[#0056D2]"
            >
              Khám phá
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {exploreOpen && (
              <div className="absolute left-0 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Chuyên đề đào tạo
                </div>
                {[
                  { label: "Tất cả khóa học", cat: "ALL" },
                  { label: "Kỹ năng Bán hàng (GT/MT)", cat: "Kỹ năng Bán hàng (GT/MT)" },
                  { label: "Quản lý & Coaching ABCD", cat: "Quản lý & Coaching" },
                  { label: "Trade Marketing & Data", cat: "Trade Marketing & Data" },
                  { label: "Chuyển đổi số & AI", cat: "Chuyển đổi số & AI" },
                ].map((item) => (
                  <Link
                    key={item.cat}
                    href={`/?category=${encodeURIComponent(item.cat)}`}
                    onClick={() => setExploreOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#F0F6FF] hover:text-[#0056D2]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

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
              {/* Notification Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Thông báo khóa học"
                  className="relative rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <Bell className="h-4 w-4" />
                  {(notifications.length > 0 || pendingApprovalsCount > 0) && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {notifications.length + pendingApprovalsCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl z-50">
                    {pendingApprovalsCount > 0 && (
                      <Link
                        href="/admin?tab=attempts"
                        onClick={() => setNotifOpen(false)}
                        className="block border-b border-amber-200 bg-amber-50 px-4 py-3 transition hover:bg-amber-100"
                      >
                        <div className="text-xs font-bold text-amber-900">
                          Yêu cầu phê duyệt chứng chỉ ({pendingApprovalsCount})
                        </div>
                        <div className="mt-0.5 text-[11px] text-amber-700">
                          Bấm để vào duyệt &amp; ký số hàng loạt →
                        </div>
                      </Link>
                    )}
                    <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
                      <span className="text-xs font-bold text-slate-800">
                        Khóa học được giao ({notifications.length})
                      </span>
                      <Link
                        href="/my-learning"
                        onClick={() => setNotifOpen(false)}
                        className="text-[11px] font-semibold text-[#0056D2] hover:underline"
                      >
                        Xem lộ trình
                      </Link>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 && pendingApprovalsCount === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-slate-500">
                          Bạn đã hoàn thành tất cả khóa học được giao!
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={`/courses/${n.courseSlug}`}
                            onClick={() => setNotifOpen(false)}
                            className="block px-4 py-3 transition hover:bg-slate-50"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 line-clamp-2">
                                {n.courseTitle}
                              </p>
                              {n.isRequired && (
                                <span className="shrink-0 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                  Bắt buộc
                                </span>
                              )}
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                              <span>
                                Tiến độ: {n.doneLessons}/{n.totalLessons} bài ({n.progressPct}%)
                              </span>
                              {n.dueDate && (
                                <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                                  <Clock className="h-3 w-3" />
                                  Hạn: {n.dueDate}
                                </span>
                              )}
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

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
