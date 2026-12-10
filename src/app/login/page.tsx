"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, Mail, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại");
        setLoading(false);
        return;
      }
      router.push(data.user?.role === "ADMIN" ? "/admin" : "/");
      router.refresh();
    } catch {
      setError("Không thể kết nối đến máy chủ");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex items-center justify-center gap-2.5">
            <img src="/cj-logo.svg" alt="CJ Foods" className="h-10 w-auto" />
            <span className="text-2xl font-extrabold tracking-tight text-[#0F2942]">
              Foods <span className="text-[#0056D2]">Academy</span>
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">Hệ thống Đào tạo &amp; Kiểm tra Nội bộ CJ Foods VN</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email công ty
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@cjacademy.local"
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#0F2942] focus:ring-2 focus:ring-[#0F2942]/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#0F2942] focus:ring-2 focus:ring-[#0F2942]/15"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2942] py-2.5 text-sm font-semibold text-white transition hover:bg-[#173B5E] disabled:opacity-60"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập vào lớp học"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="mb-2 text-xs font-semibold text-slate-600">Tài khoản Demo (click để điền nhanh):</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("admin@cjacademy.local");
                setPassword("Admin123!");
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-[#0F2942]"
            >
              <span className="block font-bold text-[#0F2942]">SE - CJ Foods VN (Admin)</span>
              <span className="text-[11px] text-slate-500">admin@cjacademy.local</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("minh.nguyen@cjacademy.local");
                setPassword("Learner123!");
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-[#0F2942]"
            >
              <span className="block font-bold text-emerald-700">Học viên (Minh)</span>
              <span className="text-[11px] text-slate-500">minh.nguyen@...</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
