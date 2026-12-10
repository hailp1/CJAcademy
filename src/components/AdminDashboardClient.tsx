"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  BookOpen,
  Award,
  Download,
  PlusCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
} from "lucide-react";

interface LearnerStat {
  id: string;
  name: string;
  email: string;
  department: string;
  completedLessons: number;
  totalLessons: number;
  totalWatchMin: number;
  attemptsCount: number;
  bestScore: number | null;
  lastActive: string | null;
}

interface CourseStat {
  id: string;
  title: string;
  slug: string;
  category: string;
  chaptersCount: number;
  lessonsCount: number;
  avgCompletionPct: number;
  quizPassCount: number;
}

export function AdminDashboardClient({
  learners,
  courses,
  totalLessons,
}: {
  learners: LearnerStat[];
  courses: CourseStat[];
  totalLessons: number;
}) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Nghiên cứu & Tư duy");
  const [description, setDescription] = useState("");
  const [chapterTitle, setChapterTitle] = useState("Chương 1: Tổng quan");
  const [lessonTitle, setLessonTitle] = useState("1.1 Bài mở đầu");
  const [videoUrl, setVideoUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const avgTeamPct =
    learners.length > 0 && totalLessons > 0
      ? Math.round(
          (learners.reduce((a, l) => a + l.completedLessons, 0) /
            (learners.length * totalLessons)) *
            100
        )
      : 0;

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          chapterTitle,
          lessonTitle,
          videoUrl,
        }),
      });
      if (res.ok) {
        setShowModal(false);
        setTitle("");
        setDescription("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Quản trị & Tracking CJ Academy</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi chi tiết tiến độ xem clip, điểm bài test của từng thành viên và quản lý khoá học.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/admin/tracking"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Xuất CSV Tracking
          </a>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173B5E]"
          >
            <PlusCircle className="h-4 w-4" /> Thêm Khoá học mới
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>HỌC VIÊN NỘI BỘ</span>
            <Users className="h-4 w-4 text-[#0F2942]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#0F2942]">{learners.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>KHOÁ HỌC ĐANG MỞ</span>
            <BookOpen className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#0F2942]">{courses.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>HOÀN THÀNH TRUNG BÌNH</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-700">{avgTeamPct}%</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>LƯỢT ĐẠT TEST CUỐI KHOÁ</span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#0F2942]">
            {courses.reduce((a, c) => a + c.quizPassCount, 0)}
          </div>
        </div>
      </div>

      {/* Learner Tracking Table */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-[#0F2942]">Tracking Chi tiết Học viên</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Học viên</th>
                <th className="px-6 py-3">Phòng ban</th>
                <th className="px-6 py-3">Tiến độ bài học</th>
                <th className="px-6 py-3">Thời lượng xem</th>
                <th className="px-6 py-3">Điểm Test cao nhất</th>
                <th className="px-6 py-3">Hoạt động gần nhất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {learners.map((l) => {
                const pct =
                  l.totalLessons > 0 ? Math.round((l.completedLessons / l.totalLessons) * 100) : 0;
                return (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-[#0F2942]">{l.name}</div>
                      <div className="text-xs text-slate-500">{l.email}</div>
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium text-slate-700">{l.department}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#0F2942]">
                          {l.completedLessons}/{l.totalLessons} ({pct}%)
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" /> {l.totalWatchMin} phút
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      {l.bestScore !== null ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            l.bestScore >= 80
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {l.bestScore}% ({l.attemptsCount} lượt)
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Chưa làm test</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">
                      {l.lastActive ? new Date(l.lastActive).toLocaleString("vi-VN") : "Chưa học"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Course Analytics Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-[#0F2942]">Hiệu quả các Khoá học</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Khoá học</th>
                <th className="px-6 py-3">Danh mục</th>
                <th className="px-6 py-3">Cấu trúc</th>
                <th className="px-6 py-3">Hoàn thành TB</th>
                <th className="px-6 py-3">Đạt Test</th>
                <th className="px-6 py-3">Truy cập</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-semibold text-[#0F2942]">{c.title}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">{c.category}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">
                    {c.chaptersCount} chương • {c.lessonsCount} clip
                  </td>
                  <td className="px-6 py-3.5 text-xs font-bold text-emerald-700">
                    {c.avgCompletionPct}%
                  </td>
                  <td className="px-6 py-3.5 text-xs font-bold text-[#0F2942]">
                    {c.quizPassCount} học viên
                  </td>
                  <td className="px-6 py-3.5">
                    <Link
                      href={`/courses/${c.slug}/learn`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2942] hover:underline"
                    >
                      Mở lớp <ExternalLink className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Course Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#0F2942]">Thêm Khoá học mới</h3>
            <form onSubmit={handleCreateCourse} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Tên khoá học</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="VD: Kỹ năng Phân tích Dữ liệu Nội bộ"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Danh mục</label>
                <input
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Mô tả ngắn</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Tên Chương 1</label>
                  <input
                    value={chapterTitle}
                    onChange={(e) => setChapterTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Tên Clip đầu tiên</label>
                  <input
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Link Video MP4 (tuỳ chọn)</label>
                <input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://... hoặc /videos/clip.mp4"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173B5E]"
                >
                  {saving ? "Đang lưu..." : "Tạo khoá học"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
