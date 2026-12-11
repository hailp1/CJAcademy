"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  BookOpen,
  Users,
  ClipboardCheck,
  FileSpreadsheet,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  HardDrive,
  Bell,
} from "lucide-react";

interface AdminShellProps {
  user: {
    name: string;
    email: string;
    jobRole: string;
    department: string;
  };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { id: "overview", label: "Tổng quan LMS", href: "/admin?tab=overview", icon: LayoutDashboard },
  { id: "profiles", label: "Hồ sơ & Gán khóa học", href: "/admin?tab=profiles", icon: Target },
  { id: "courses", label: "Quản lý Khóa học", href: "/admin?tab=courses", icon: BookOpen },
  { id: "users", label: "Nhân sự & Phân quyền", href: "/admin?tab=users", icon: Users },
  { id: "attempts", label: "Lịch sử Thi & Chứng chỉ", href: "/admin?tab=attempts", icon: ClipboardCheck },
  { id: "reports", label: "Ma trận & Báo cáo", href: "/admin?tab=reports", icon: FileSpreadsheet },
  { id: "quota", label: "Quota Cloudflare Free", href: "/admin?tab=quota", icon: HardDrive },
];

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingApprovals, setPendingApprovals] = useState(0);

  const activeTab = pathname.startsWith("/admin/courses/")
    ? "courses"
    : searchParams.get("tab") || "overview";

  useEffect(() => {
    let cancelled = false;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && typeof d?.pendingApprovalsCount === "number") {
          setPendingApprovals(d.pendingApprovalsCount);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname, activeTab]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
    window.location.href = "/login";
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B192C] text-slate-200">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white p-1">
              <img src="/cj-logo.svg" alt="CJ Foods" className="h-6 w-auto" />
            </div>
            <div>
              <span className="block text-sm font-extrabold tracking-tight text-white">
                CJ Academy <span className="text-sky-400">Admin</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                LMS Management Portal
              </span>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-3 py-4">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Quản trị Đào tạo
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#0056D2] text-white shadow-sm"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === "attempts" && pendingApprovals > 0 && (
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {pendingApprovals}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Liên kết nhanh
            </p>
            <Link
              href="/"
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <span>Giao diện Học viên</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Admin User Footer */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sky-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{user.name}</p>
            <p className="truncate text-[11px] text-slate-400">{user.email} • {user.jobRole}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Đăng xuất Admin
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F5F9]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <div className="flex-1 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-2xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 lg:hidden"
              aria-label="Mở menu quản trị"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              CJ Foods Việt Nam • Hệ thống Quản trị Đào tạo (LMS)
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            {pendingApprovals > 0 && (
              <Link
                href="/admin?tab=attempts"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
              >
                <Bell className="h-3.5 w-3.5 text-amber-600" />
                <span>{pendingApprovals} bằng chờ duyệt</span>
              </Link>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Xem trang Học viên
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>
        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
