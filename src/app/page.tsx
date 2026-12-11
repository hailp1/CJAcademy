import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
  Play,
  Layers,
  Sparkles,
  FileText,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

export const dynamic = "force-dynamic";

const CARD_PALETTES = [
  "from-[#0F2942] via-[#133B5C] to-[#0056D2]",
  "from-[#1E293B] via-[#0F4C5C] to-[#0D9488]",
  "from-[#1E1B4B] via-[#312E81] to-[#4338CA]",
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const q = (params.q || "").trim().toLowerCase();
  const activeCat = params.category || "ALL";

  const rawCourses = await prisma.course.findMany({
    where: { isPublished: true },
    include: {
      chapters: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
            include: { attachments: true },
          },
        },
      },
      quizzes: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Always prioritize the flagship real-video course first
  const isFlagship = (c: (typeof rawCourses)[number]) =>
    c.slug === "ngay-ban-hang-thanh-cong-nvbh-cj-foods" ||
    c.chapters.some((ch) =>
      ch.lessons.some((l) => l.videoUrl.includes("r2.dev"))
    );

  const courses = [...rawCourses].sort((a, b) => {
    const aReal = isFlagship(a) ? 1 : 0;
    const bReal = isFlagship(b) ? 1 : 0;
    if (aReal !== bReal) return bReal - aReal;
    return 0;
  });

  const userProgress = user
    ? await prisma.lessonProgress.findMany({
        where: { userId: user.id },
        orderBy: { lastWatchedAt: "desc" },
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

  // Featured resume course (first in-progress course or first course)
  const featuredCourse = courses[0] || null;
  const featuredLessons = featuredCourse ? featuredCourse.chapters.flatMap((ch) => ch.lessons) : [];
  const featuredDone = featuredLessons.filter((l) => completedSet.has(l.id)).length;
  const featuredPct =
    featuredLessons.length > 0 ? Math.round((featuredDone / featuredLessons.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Coursera-style Editorial Hero + Resume Card */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-[#F0F6FF] to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0056D2]/20 bg-white px-3 py-1 text-xs font-bold text-[#0056D2] shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              NỀN TẢNG ĐÀO TẠO NỘI BỘ CJ ACADEMY
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {user ? `Chào ${user.name}, tiếp tục hành trình học tập` : "Nâng chuẩn năng lực đội ngũ cùng CJ Academy"}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              Hệ thống bài giảng chia theo chương chuẩn mực, tài liệu đính kèm thực chiến và bài kiểm tra đánh giá năng lực cuối mỗi chuyên đề.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {featuredCourse && (
                <Link
                  href={`/courses/${featuredCourse.slug}/learn`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0056D2] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#00419E]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {featuredPct > 0 ? "Tiếp tục học ngay" : "Bắt đầu khoá đầu tiên"}
                </Link>
              )}
              {!user && (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Đăng nhập tài khoản nội bộ
                </Link>
              )}
            </div>
          </div>

          {/* Right: Active Learning / Progress Summary Card */}
          {featuredCourse && (
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                    {user ? "Đang học gần đây" : "Khoá học nổi bật"}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {featuredCourse.category}
                  </span>
                </div>

                <h2 className="mt-2.5 text-lg font-bold leading-snug text-slate-900">
                  {featuredCourse.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">Giảng viên: {featuredCourse.instructor}</p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      Hoàn thành {featuredDone}/{featuredLessons.length} bài giảng
                    </span>
                    <span className="font-bold text-[#0056D2]">{featuredPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0056D2] transition-all"
                      style={{ width: `${featuredPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" /> {featuredCourse.chapters.length} chương
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-amber-500" /> Có bài Test
                    </span>
                  </div>
                  <Link
                    href={`/courses/${featuredCourse.slug}/learn`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0056D2] hover:underline"
                  >
                    Vào lớp <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Coursera-style Partner / Department Strip */}
      <section className="border-b border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Chuẩn hoá năng lực đội ngũ CJ Foods Việt Nam:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-[#0F2942]">
            <span className="rounded-md bg-slate-100 px-3 py-1.5">GT General Trade</span>
            <span className="rounded-md bg-slate-100 px-3 py-1.5">MT Modern Trade</span>
            <span className="rounded-md bg-slate-100 px-3 py-1.5">Field Coaching ABCD</span>
            <span className="rounded-md bg-slate-100 px-3 py-1.5">Trade Marketing</span>
            <span className="rounded-md bg-slate-100 px-3 py-1.5">Bibigo • Cầu Tre</span>
          </div>
        </div>
      </section>

      {/* Role-Based Learning Paths (Coursera-style Section) */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-slate-900">Lộ trình Đào tạo theo Vai trò</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Chọn lộ trình chuẩn hoá năng lực theo vị trí công việc tại CJ Foods Việt Nam
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href="/?category=K%E1%BB%B9%20n%C4%83ng%20B%C3%A1n%20h%C3%A0ng%20(GT%2FMT)"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#0056D2] hover:shadow-md"
          >
            <span className="inline-block rounded bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#0056D2]">
              SALES REPRESENTATIVE (GT/MT)
            </span>
            <h3 className="mt-2.5 text-base font-bold text-slate-900">
              Nhân viên Kinh doanh Thực địa
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Thành thạo Quy trình Bán hàng 5 Bước, Hiểu Bộ Sản phẩm Bibigo/Cầu Tre &amp; Chính sách KPI.
            </p>
          </Link>
          <Link
            href="/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#0056D2] hover:shadow-md"
          >
            <span className="inline-block rounded bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
              SUPERVISOR / ASM
            </span>
            <h3 className="mt-2.5 text-base font-bold text-slate-900">
              Giám sát &amp; Quản lý Vùng
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Làm chủ Quy trình Coaching ABCD ngoài thị trường, Quản lý Lãnh thổ &amp; Tối ưu tuyến MCP.
            </p>
          </Link>
          <Link
            href="/?category=Trade%20Marketing"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#0056D2] hover:shadow-md"
          >
            <span className="inline-block rounded bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              TRADE MARKETING &amp; MERCHANDISING
            </span>
            <h3 className="mt-2.5 text-base font-bold text-slate-900">
              Trưng bày &amp; Kích hoạt Điểm bán
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Chuẩn hoá trưng bày tủ mát/tủ đông, quản lý POSM và triển khai chương trình khuyến mãi hiệu quả.
            </p>
          </Link>
        </div>
      </section>

      {/* Catalog Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Danh mục Khoá học ({filteredCourses.length})
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Chọn chuyên đề phù hợp với lộ trình phát triển của bạn
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCat === cat
                    ? "bg-[#0056D2] text-white shadow-xs"
                    : "border border-slate-300 bg-white text-slate-700 hover:border-[#0056D2] hover:text-[#0056D2]"
                }`}
              >
                {cat === "ALL" ? "Tất cả" : cat}
              </Link>
            ))}
          </div>
        </div>

        {/* Coursera Course Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course, idx) => {
            const allLessons = course.chapters.flatMap((ch) => ch.lessons);
            const totalLessons = allLessons.length;
            const doneLessons = allLessons.filter((l) => completedSet.has(l.id)).length;
            const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
            const totalMin = Math.max(
              1,
              Math.round(allLessons.reduce((a, l) => a + l.durationSec, 0) / 60)
            );
            const attachCount = allLessons.reduce((a, l) => a + l.attachments.length, 0);
            const quizPassed = course.quizzes.some((qz) => passedQuizSet.has(qz.id));
            const palette = CARD_PALETTES[idx % CARD_PALETTES.length];

            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#0056D2]/40 hover:shadow-lg"
              >
                {/* Academic Thumbnail Cover */}
                <div
                  className={`relative flex h-40 flex-col justify-between overflow-hidden bg-gradient-to-br ${palette} p-5 text-white`}
                >
                  {/* Subtle decorative geometric circles */}
                  <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                  <div className="pointer-events-none absolute -bottom-10 right-12 h-24 w-24 rounded-full bg-amber-400/15" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#0F2942] shadow-xs">
                      <img src="/cj-logo.svg" alt="CJ" className="h-4 w-auto" />
                      Foods Academy
                    </span>
                    {quizPassed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <CheckCircle2 className="h-3 w-3" /> Đã đạt Test
                      </span>
                    )}
                  </div>

                  <div className="relative z-10">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                      {course.category}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-semibold text-slate-500">{course.instructor}</div>
                  <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-slate-900 group-hover:text-[#0056D2]">
                    {course.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                    {course.description}
                  </p>

                  {/* Metadata */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#0056D2]" />
                      {course.chapters.length} chương • {totalLessons} clip
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#0056D2]" />
                      {totalMin} phút
                    </span>
                    {attachCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-amber-600" />
                        {attachCount} tài liệu
                      </span>
                    )}
                  </div>

                  {/* Progress Footer */}
                  <div className="mt-4 border-t border-slate-100 pt-3.5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        {pct > 0 ? `Tiến độ: ${doneLessons}/${totalLessons} clip` : "Chưa bắt đầu"}
                      </span>
                      <span className="font-bold text-[#0056D2]">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          pct === 100 ? "bg-emerald-600" : "bg-[#0056D2]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
