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
  FileText,
  ArrowRight,
} from "lucide-react";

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
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Editorial Hero + Active Learning Summary */}
      <section className="border-b border-[#E0E4EA] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0056D2]">
              CJ Foods Việt Nam • Sales &amp; Trade Excellence
            </p>
            <h1 className="mt-3 font-serif text-3xl font-bold leading-[1.18] tracking-tight text-[#1F1F1F] sm:text-[42px]">
              {user ? `Chào ${user.name}, tiếp tục hành trình học tập` : "Nâng chuẩn năng lực đội ngũ cùng CJ Academy"}
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#525D6A]">
              Hệ thống bài giảng thực chiến theo từng chuyên đề, tài liệu biểu mẫu chuẩn hóa và bài kiểm tra đánh giá năng lực kèm chứng chỉ xác thực QR.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {featuredCourse && (
                <Link
                  href={`/courses/${featuredCourse.slug}/learn`}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0056D2] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00419E]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {featuredPct > 0 ? "Tiếp tục học ngay" : "Bắt đầu khoá chủ đạo"}
                </Link>
              )}
              {!user && (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-md border border-[#0056D2] bg-white px-6 py-3 text-sm font-semibold text-[#0056D2] transition-colors hover:bg-[#F0F6FF]"
                >
                  Đăng nhập tài khoản nội bộ
                </Link>
              )}
            </div>
          </div>

          {/* Right: Active Learning / Progress Summary Card */}
          {featuredCourse && (
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-[#D8DFE8] bg-[#F8FAFC] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                    {user ? "Khóa học trọng tâm" : "Khoá học chủ đạo"}
                  </span>
                  <span className="text-[11px] font-semibold text-[#525D6A]">
                    {featuredCourse.category}
                  </span>
                </div>

                <h2 className="mt-2.5 text-lg font-bold leading-snug text-[#1F1F1F]">
                  {featuredCourse.title}
                </h2>
                <p className="mt-1 text-xs text-[#525D6A]">Giảng viên: {featuredCourse.instructor}</p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#525D6A]">
                      Hoàn thành {featuredDone}/{featuredLessons.length} bài giảng
                    </span>
                    <span className="font-bold text-[#0056D2]">{featuredPct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#0056D2] transition-all"
                      style={{ width: `${featuredPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E0E4EA] pt-3.5">
                  <div className="flex items-center gap-3 text-xs text-[#525D6A]">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" /> {featuredCourse.chapters.length} chương
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-amber-600" /> Có bài Test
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

      {/* Competency Strip */}
      <section className="border-b border-[#E0E4EA] bg-[#F5F7FA] py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span className="text-xs font-semibold text-[#525D6A]">
            Chuẩn hoá năng lực thực thi tại CJ Foods Việt Nam
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-[#1F1F1F]">
            <span>GT General Trade</span>
            <span className="text-slate-300">•</span>
            <span>MT Modern Trade</span>
            <span className="text-slate-300">•</span>
            <span>Field Coaching ABCD</span>
            <span className="text-slate-300">•</span>
            <span>Trade Marketing</span>
            <span className="text-slate-300">•</span>
            <span>Bibigo &amp; Cầu Tre</span>
          </div>
        </div>
      </section>

      {/* Role-Based Learning Paths */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#1F1F1F]">Lộ trình Đào tạo theo Vai trò</h2>
          <p className="mt-0.5 text-sm text-[#525D6A]">
            Chọn lộ trình chuẩn hoá năng lực theo vị trí công việc tại CJ Foods Việt Nam
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href="/?category=K%E1%BB%B9%20n%C4%83ng%20B%C3%A1n%20h%C3%A0ng%20(GT%2FMT)"
            className="rounded-lg border border-[#E0E4EA] bg-white p-5 transition-colors hover:border-[#0056D2]"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
              Sales Representative (GT/MT)
            </span>
            <h3 className="mt-2 text-base font-bold text-[#1F1F1F]">
              Nhân viên Kinh doanh Thực địa
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#525D6A]">
              Thành thạo Quy trình Bán hàng 5 Bước, Hiểu Bộ Sản phẩm Bibigo/Cầu Tre &amp; Chính sách KPI.
            </p>
          </Link>
          <Link
            href="/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching"
            className="rounded-lg border border-[#E0E4EA] bg-white p-5 transition-colors hover:border-[#0056D2]"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Supervisor / ASM
            </span>
            <h3 className="mt-2 text-base font-bold text-[#1F1F1F]">
              Giám sát &amp; Quản lý Vùng
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#525D6A]">
              Làm chủ Quy trình Coaching ABCD ngoài thị trường, Quản lý Lãnh thổ &amp; Tối ưu tuyến MCP.
            </p>
          </Link>
          <Link
            href="/?category=Trade%20Marketing%20%26%20Data"
            className="rounded-lg border border-[#E0E4EA] bg-white p-5 transition-colors hover:border-[#0056D2]"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Trade Marketing &amp; Analytics
            </span>
            <h3 className="mt-2 text-base font-bold text-[#1F1F1F]">
              Phân tích Dữ liệu &amp; Thực thi Điểm bán
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#525D6A]">
              Làm chủ dữ liệu DMS/RTM/SNS, tối ưu Assortment/MSL, độ phủ phân phối và ROI khuyến mãi.
            </p>
          </Link>
        </div>
      </section>

      {/* Catalog Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1F1F1F] sm:text-2xl">
              Danh mục Khoá học ({filteredCourses.length})
            </h2>
            <p className="mt-0.5 text-sm text-[#525D6A]">
              Chọn chuyên đề phù hợp với lộ trình phát triển của bạn
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  activeCat === cat
                    ? "bg-[#0056D2] text-white"
                    : "border border-[#D8DFE8] bg-white text-[#1F1F1F] hover:border-[#0056D2] hover:text-[#0056D2]"
                }`}
              >
                {cat === "ALL" ? "Tất cả" : cat}
              </Link>
            ))}
          </div>
        </div>

        {/* Clean Coursera Course Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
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
            const flagship = isFlagship(course);

            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E0E4EA] bg-white transition-shadow duration-200 hover:shadow-md"
              >
                {/* Clean Editorial Cover */}
                <div
                  className={`relative flex h-36 flex-col justify-between border-b border-[#E0E4EA] p-4 ${
                    flagship
                      ? "bg-[#0F2942] text-white"
                      : "bg-[#EEF2F7] text-[#0F2942]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        flagship ? "text-blue-200" : "text-[#0056D2]"
                      }`}
                    >
                      {course.category}
                    </span>
                    {quizPassed ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        <CheckCircle2 className="h-3 w-3" /> Đã đạt Test
                      </span>
                    ) : flagship ? (
                      <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Khóa học thực tế
                      </span>
                    ) : null}
                  </div>

                  <div className="line-clamp-2 font-serif text-base font-bold leading-snug">
                    {course.title}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  {/* Coursera-style Partner Row */}
                  <div className="flex items-center gap-2">
                    <img src="/cj-logo.svg" alt="CJ Foods" className="h-4 w-auto" />
                    <span className="text-xs font-semibold text-[#525D6A]">
                      CJ Foods Việt Nam
                    </span>
                  </div>

                  <h3 className="mt-2.5 line-clamp-2 text-[16px] font-bold leading-snug text-[#1F1F1F] group-hover:text-[#0056D2]">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#525D6A]">
                    {course.description}
                  </p>

                  {/* Metadata */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#525D6A]">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#0056D2]" />
                      {course.chapters.length} chương • {totalLessons} bài
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#525D6A]" />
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
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#525D6A]">
                        {pct > 0 ? `Tiến độ: ${doneLessons}/${totalLessons} bài` : "Chưa bắt đầu"}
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
