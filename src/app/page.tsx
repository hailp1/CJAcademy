import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { BookOpen, Clock, CheckCircle2, Award, PlayCircle, Layers } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const user = await getCurrentUser();

  const params = await searchParams;
  const q = (params.q || "").trim().toLowerCase();
  const activeCat = params.category || "ALL";

  const courses = await prisma.course.findMany({
    where: { isPublished: true },
    include: {
      chapters: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: { orderBy: { orderIndex: "asc" } },
        },
      },
      quizzes: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const userProgress = user
    ? await prisma.lessonProgress.findMany({
        where: { userId: user.id },
      })
    : [];
  const completedSet = new Set(userProgress.filter((p) => p.isCompleted).map((p) => p.lessonId));

  const userAttempts = user
    ? await prisma.quizAttempt.findMany({
        where: { userId: user.id, passed: true },
      })
    : [];
  const passedQuizSet = new Set(userAttempts.map((a) => a.quizId));

  const categories = ["ALL", ...Array.from(new Set(courses.map((c) => c.category)))];

  const filteredCourses = courses.filter((c) => {
    const matchCat = activeCat === "ALL" || c.category === activeCat;
    const matchQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Academic Hero Banner */}
      <section className="mb-8 rounded-2xl bg-gradient-to-r from-[#0F2942] via-[#163A5C] to-[#1D4B75] p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
              <Award className="h-3.5 w-3.5" />
              {user ? `Chào mừng trở lại, ${user.name}` : "Khách tham quan • Đăng nhập để lưu tiến độ"}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Thư viện Đào tạo Nội bộ CJ Academy
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-200">
              Học tập có hệ thống theo từng chương, tải tài liệu đính kèm thực chiến và hoàn thành bài kiểm tra cuối khoá để ghi nhận năng lực.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="rounded-xl bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
              <div className="text-2xl font-bold text-amber-400">{courses.length}</div>
              <div className="text-xs text-slate-200">Khoá học</div>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
              <div className="text-2xl font-bold text-emerald-400">{completedSet.size}</div>
              <div className="text-xs text-slate-200">Bài đã xong</div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filter */}
      <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeCat === cat
                  ? "bg-[#0F2942] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-[#0F2942] hover:text-[#0F2942]"
              }`}
            >
              {cat === "ALL" ? "Tất cả danh mục" : cat}
            </Link>
          ))}
        </div>

        <form action="/" method="GET" className="flex gap-2">
          {activeCat !== "ALL" && <input type="hidden" name="category" value={activeCat} />}
          <input
            type="text"
            name="q"
            defaultValue={params.q || ""}
            placeholder="Tìm khoá học, kỹ năng..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#0F2942] sm:w-64"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173B5E]"
          >
            Tìm
          </button>
        </form>
      </section>

      {/* Course Grid */}
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course) => {
          const allLessons = course.chapters.flatMap((ch) => ch.lessons);
          const totalLessons = allLessons.length;
          const doneLessons = allLessons.filter((l) => completedSet.has(l.id)).length;
          const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
          const totalMin = Math.max(1, Math.round(allLessons.reduce((a, l) => a + l.durationSec, 0) / 60));
          const quizPassed = course.quizzes.some((qz) => passedQuizSet.has(qz.id));

          return (
            <div
              key={course.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-[#0F2942]/40 hover:shadow-md"
            >
              {/* Academic Course Card Header */}
              <div className="relative flex h-36 flex-col justify-between bg-gradient-to-br from-[#0F2942] to-[#1E4E79] p-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    {course.category}
                  </span>
                  {quizPassed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Đã đạt Test
                    </span>
                  )}
                </div>
                <div className="text-xs font-medium text-slate-200">{course.instructor}</div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="line-clamp-2 text-lg font-bold text-[#0F2942]">{course.title}</h2>
                <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                  {course.description}
                </p>

                <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-[#0F2942]" />
                    {course.chapters.length} chương
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-[#0F2942]" />
                    {totalLessons} clip
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#0F2942]" />
                    {totalMin} phút
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">Tiến độ của bạn</span>
                    <span className="font-bold text-[#0F2942]">{pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct === 100 ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <Link
                  href={`/courses/${course.slug}/learn`}
                  className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-[#0F2942] py-2.5 text-sm font-semibold text-white transition hover:bg-[#173B5E]"
                >
                  <PlayCircle className="h-4 w-4" />
                  {pct > 0 ? "Tiếp tục học" : "Bắt đầu khoá học"}
                </Link>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
