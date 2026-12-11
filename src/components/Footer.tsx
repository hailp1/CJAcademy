"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();
  if (pathname.includes("/learn") || pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-16 border-t border-slate-200 bg-[#F5F7F8] text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img src="/cj-logo.svg" alt="CJ Foods" className="h-9 w-auto" />
              <div className="leading-none">
                <span className="text-lg font-extrabold tracking-tight text-[#0F2942]">
                  Foods <span className="text-[#0056D2]">Academy</span>
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  CJ Foods Việt Nam
                </span>
              </div>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Nền tảng đào tạo nội bộ chuẩn FMCG dành cho đội ngũ Sales GT/MT, Giám sát vùng (ASM/SS) và Trade Marketing tại CJ Foods Việt Nam.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F2942]">
              Phụ trách bởi: <span className="text-[#0056D2]">SE - CJ Foods VN</span>
            </div>
          </div>

          {/* Column 2 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Chương trình Trọng tâm
            </h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/courses/quy-trinh-ban-hang-5-buoc-cj-foods/learn" className="hover:text-[#0056D2]">
                  Quy trình Bán hàng 5 Bước
                </Link>
              </li>
              <li>
                <Link href="/courses/quy-trinh-coaching-abcd-cj-foods/learn" className="hover:text-[#0056D2]">
                  Quy trình Coaching ABCD
                </Link>
              </li>
              <li>
                <Link href="/courses/quan-ly-lanh-tho-tuyen-ban-hang/learn" className="hover:text-[#0056D2]">
                  Quản lý Lãnh thổ &amp; Tuyến MCP
                </Link>
              </li>
              <li>
                <Link href="/courses/hieu-bo-san-pham-cj-foods-viet-nam/learn" className="hover:text-[#0056D2]">
                  Bộ Sản phẩm Bibigo • Cầu Tre
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Chính sách &amp; Vận hành
            </h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/courses/chinh-sach-kpi-thuong-trade-promotion/learn" className="hover:text-[#0056D2]">
                  Chính sách KPI &amp; Thưởng Doanh số
                </Link>
              </li>
              <li>
                <Link href="/courses/tieu-chuan-trung-bay-diem-ban-posm/learn" className="hover:text-[#0056D2]">
                  Tiêu chuẩn Trưng bày &amp; POSM
                </Link>
              </li>
              <li>
                <Link href="/?category=K%E1%BB%B9%20n%C4%83ng%20B%C3%A1n%20h%C3%A0ng%20(GT%2FMT)" className="hover:text-[#0056D2]">
                  Tài liệu &amp; Checklist Thực địa
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Quản trị &amp; Hỗ trợ
            </h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/admin" className="hover:text-[#0056D2]">
                  Dashboard Tracking Học viên
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#0056D2]">
                  Đăng nhập / Chuyển tài khoản
                </Link>
              </li>
              <li className="text-slate-500">
                Đơn vị vận hành: <strong className="text-slate-700">SE - CJ Foods VN</strong>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <div>© 2026 CJ Foods Việt Nam — CJ Academy. All rights reserved.</div>
          <div>Internal FMCG Learning Management System • Managed by SE - CJ Foods VN</div>
        </div>
      </div>
    </footer>
  );
}
