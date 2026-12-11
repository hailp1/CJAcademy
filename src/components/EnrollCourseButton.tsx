"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookPlus, CheckCircle2, Loader2, PlayCircle, ShieldCheck } from "lucide-react";

interface EnrollCourseButtonProps {
  courseId: string;
  courseSlug: string;
  isLoggedIn: boolean;
  canLearn: boolean;
  isAssigned: boolean;
  assignmentLabel?: string | null;
  hasStarted: boolean;
  progressPct: number;
}

export function EnrollCourseButton({
  courseId,
  courseSlug,
  isLoggedIn,
  canLearn,
  isAssigned,
  assignmentLabel,
  hasStarted,
  progressPct,
}: EnrollCourseButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isLoggedIn) {
    return (
      <Link
        href={`/login?next=/courses/${courseSlug}`}
        className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0056D2] shadow-lg transition hover:bg-blue-50"
      >
        <BookPlus className="h-5 w-5" />
        Đăng nhập để Đăng ký học
      </Link>
    );
  }

  if (canLearn) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/courses/${courseSlug}/learn`}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0056D2] shadow-lg transition hover:bg-blue-50"
        >
          <PlayCircle className="h-5 w-5" />
          {progressPct === 100
            ? "Xem lại khóa học"
            : hasStarted
            ? `Học tiếp (${progressPct}%)`
            : "Vào học ngay"}
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
          {isAssigned ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              {assignmentLabel || "Khóa học được chỉ định"}
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
              Đã đăng ký (Tự chủ)
            </>
          )}
        </span>
      </div>
    );
  }

  async function handleEnroll() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng ký thất bại");
        setLoading(false);
        return;
      }
      router.refresh();
      router.push(`/courses/${courseSlug}/learn`);
    } catch {
      setError("Lỗi kết nối máy chủ");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={loading}
        onClick={handleEnroll}
        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#0F2942] shadow-lg transition hover:bg-amber-300 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Đang ghi danh...
          </>
        ) : (
          <>
            <BookPlus className="h-5 w-5" />
            Đăng ký học ngay (Enroll)
          </>
        )}
      </button>
      {error && <p className="text-xs font-semibold text-rose-200">{error}</p>}
    </div>
  );
}
