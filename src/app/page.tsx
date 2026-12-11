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
  Star,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

function getCourseCover(slug: string, category: string, thumbnailUrl: string | null): string {
  if (thumbnailUrl) return thumbnailUrl;
  const s = slug.toLowerCase();
  const c = category.toLowerCase();
  if (s.includes("trade-marketing") || c.includes("trade")) {
    return "/images/cover-trade.jpg";
  }
  if (s.includes("ai-transformation") || c.includes("ai")) {
    return "/images/hero-academy.jpg";
  }
  return "/images/cover-nvbh.jpg";
}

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

  const featuredCourse = courses[0] || null;
  const featuredLessons = featuredCourse ? featuredCourse.chapters.flatMap((ch) => ch.lessons) : [];
  const featuredDone = featuredLessons.filter((l) => completedSet.has(l.id)).length;
  const featuredPct =
    featuredLessons.length > 0 ? Math.round((featuredDone / featuredLessons.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Coursera-Style Hero Banner */}
      <section className="border-b border-[#DCE3EC] bg-gradient-to-r from-[#F0F6FF] via-white to-[#F5F8FC]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
          {/* Left: Editorial Headline & Value Prop */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0056D2]">
              <span className="h-2 w-2 rounded-full bg-[#0056D2]" />
              CJ Foods Việt Nam • Sales &amp; Trade Academy
            </div>

            <h1 className="mt-3 font-serif text-3xl font-bold leading-[1.15] tracking-tight text-[#1F1F1F] sm:text-[44px]">
              {user
                ? `Chào ${user.name}, bứt phá năng lực đội ngũ`
                : "Học thực chiến, nâng chuẩn đội ngũ CJ Foods"}
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#525D6A]">
              Nền tảng đào tạo nội bộ chuẩn mực dành cho đội ngũ Kinh doanh, Trade Marketing và Quản lý vùng — kết hợp bài giảng video thực địa, dữ liệu DMS/RTM và chứng chỉ xác thực QR.
            </p>

            <ul className="mt-5 space-y-2 text-sm font-medium text-[#1F1F1F]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0056D2]" />
                Quy trình Bán hàng 5 Bước &amp; Coaching ABCD chuẩn SE
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0056D2]" />
                Phân tích dữ liệu thương mại trên hệ thống DMS, RTM &amp; SNS
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0056D2]" />
                Kiểm tra đánh giá năng lực &amp; cấp chứng chỉ điện tử có mã QR
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {featuredCourse && (
                <Link
                  href={`/courses/${featuredCourse.slug}/learn`}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0056D2] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#00419E]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {featuredPct > 0 ? "Tiếp tục học ngay" : "Bắt đầu khóa chủ đạo"}
                </Link>
              )}
              <Link
                href={user ? "/my-learning" : "/login"}
                className="inline-flex items-center gap-2 rounded-md border border-[#0056D2] bg-white px-6 py-3 text-sm font-bold text-[#0056D2] transition hover:bg-[#F0F6FF]"
              >
                {user ? "Lộ trình của tôi" : "Đăng nhập nội bộ"}
              </Link>
            </div>
          </div>

          {/* Right: Editorial Visual + Featured Course Card */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden rounded-2xl border border-[#DCE3EC] bg-white shadow-lg">
                <img
                  src="/images/hero-academy.jpg"
                  alt="CJ Foods Sales Academy"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              {featuredCourse && (
                <div className="mt-4 rounded-xl border border-[#DCE3EC] bg-white p-4 shadow-md sm:mx-4 sm:-mt-14 sm:relative sm:z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded bg-[#EBF3FF] px-2.5 py-0.5 text-[11px] font-bold text-[#0056D2]">
                      {user ? "Khóa học chủ đạo" : "Khóa học nổi bật"}
                    </span>
                    <span className="text-[11px] font-semibold text-[#525D6A]">
                      {featuredCourse.category}
                    </span>
                  </div>

                  <div className="mt-2 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-[#1F1F1F]">
                        {featuredCourse.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#525D6A]">
                        {featuredCourse.chapters.length} chương • {featuredLessons.length} bài giảng • Giảng viên: {featuredCourse.instructor}
                      </p>
                    </div>
                    <Link
                      href={`/courses/${featuredCourse.slug}/learn`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#0F2942] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#193B5C]"
                    >
                      Vào lớp <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0056D2] transition-all"
                        style={{ width: `${featuredPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#0056D2]">
                      {featuredDone}/{featuredLessons.length} ({featuredPct}%)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Metrics Bar */}
      <section className="border-b border-[#E0E4EA] bg-white py-5">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EBF3FF] text-[#0056D2]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#1F1F1F]">393+ NPP Toàn quốc</div>
              <div className="text-xs text-[#525D6A]">Chuẩn hóa dữ liệu DMS &amp; RTM</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EBF3FF] text-[#0056D2]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#1F1F1F]">7 Vai trò Chuyên biệt</div>
              <div className="text-xs text-[#525D6A]">SM, SS, ASM, KAM, RSM, Trade, SO</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EBF3FF] text-[#0056D2]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#1F1F1F]">{courses.length} Khóa học Thực chiến</div>
              <div className="text-xs text-[#525D6A]">Video hiện trường &amp; Case Study</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EBF3FF] text-[#0056D2]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#1F1F1F]">Chứng chỉ Xác thực QR</div>
              <div className="text-xs text-[#525D6A]">Tra cứu trực tuyến tức thì</div>
            </div>
          </div>
        </div>
      </section>

      {/* Role-Based Learning Paths */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-[#1F1F1F] sm:text-2xl">
              Lộ trình Đào tạo theo Vai trò
            </h2>
            <p className="mt-1 text-sm text-[#525D6A]">
              Chọn lộ trình chuẩn hóa năng lực theo vị trí công việc tại CJ Foods Việt Nam
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Link
            href="/?category=K%E1%BB%B9%20n%C4%83ng%20B%C3%A1n%20h%C3%A0ng%20(GT%2FMT)"
            className="group rounded-xl border border-[#DCE3EC] border-l-4 border-l-[#0056D2] bg-white p-5 shadow-xs transition hover:shadow-md"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
              Sales Representative (GT/MT)
            </span>
            <h3 className="mt-2 text-base font-bold text-[#1F1F1F] group-hover:text-[#0056D2]">
              Nhân viên Kinh doanh Thực địa
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525D6A]">
              Thành thạo Quy trình Bán hàng 5 Bước, Hiểu Bộ Sản phẩm Bibigo/Cầu Tre &amp; Chính sách KPI.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0056D2]">
              Xem chuyên đề <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching"
            className="group rounded-xl border border-[#DCE3EC] border-l-4 border-l-amber-500 bg-white p-5 shadow-xs transition hover:shadow-md"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Supervisor / ASM
            </span>
            <h3 className="mt-2 text-base font-bold text-[#1F1F1F] group-hover:text-[#0056D2]">
              Giám sát &amp; Quản lý Vùng
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525D6A]">
              Làm chủ Quy trình Coaching ABCD ngoài thị trường, Quản lý Lãnh thổ &amp; Tối ưu tuyến MCP.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0056D2]">
              Xem chuyên đề <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/?category=Trade%20Marketing%20%26%20Data"
            className="group rounded-xl border border-[#DCE3EC] border-l-4 border-l-emerald-600 bg-white p-5 shadow-xs transition hover:shadow-md"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Trade Marketing &amp; Analytics
            </span>
            <h3 className="mt-2 text-base font-bold text-[#1F1F1F] group-hover:text-[#0056D2]">
              Phân tích Dữ liệu &amp; Thực thi Điểm bán
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525D6A]">
              Làm chủ dữ liệu DMS/RTM/SNS, tối ưu Assortment/MSL, độ phủ phân phối và ROI khuyến mãi.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0056D2]">
              Xem chuyên đề <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* Coursera-Style Course Catalog */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold text-[#1F1F1F] sm:text-2xl">
              Danh mục Khoá học ({filteredCourses.length})
            </h2>
            <p className="mt-0.5 text-sm text-[#525D6A]">
              Chương trình đào tạo được thiết kế riêng cho từng cấp bậc tại CJ Foods Việt Nam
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

        {/* Rich Coursera Course Cards Grid */}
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
            const coverSrc = getCourseCover(course.slug, course.category, course.thumbnailUrl);

            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE3EC] bg-white shadow-xs transition-all duration-200 hover:border-[#0056D2]/50 hover:shadow-lg"
              >
                {/* 16:9 Editorial Photography Cover */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                  <img
                    src={coverSrc}
                    alt={course.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />

                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0F2942] shadow-xs">
                      {course.category}
                    </span>
                  </div>

                  <div className="absolute right-3 top-3">
                    {quizPassed ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
                        <CheckCircle2 className="h-3 w-3" /> Đã đạt Test
                      </span>
                    ) : flagship ? (
                      <span className="rounded bg-[#0056D2] px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
                        Khóa học thực tế
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  {/* Coursera Partner Attribution Row */}
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white p-0.5">
                      <img src="/cj-logo.svg" alt="CJ Foods" className="h-4 w-auto" />
                    </div>
                    <span className="text-xs font-semibold text-[#525D6A]">
                      CJ Foods Việt Nam
                    </span>
                  </div>

                  <h3 className="mt-2.5 line-clamp-2 text-[17px] font-bold leading-snug text-[#1F1F1F] group-hover:text-[#0056D2]">
                    {course.title}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#525D6A]">
                    {course.description}
                  </p>

                  {/* Coursera Rating & Metadata Row */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#525D6A]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#1F1F1F]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      4.9
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-[#0056D2]" />
                      {course.chapters.length} chương • {totalLessons} bài
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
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

      {/* Bottom Coursera Enterprise CTA Banner */}
      <section className="bg-[#0F2942] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight">
              Sẵn sàng chuẩn hóa năng lực đội ngũ kinh doanh?
            </h2>
            <p className="mt-1.5 text-sm text-blue-100">
              Hoàn thành bài giảng, vượt qua bài đánh giá ≥ 80% và nhận chứng chỉ điện tử có mã QR xác thực từ CJ Foods Sales Academy.
            </p>
          </div>
          <Link
            href={user ? "/my-learning" : "/login"}
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-bold text-[#0056D2] transition hover:bg-blue-50"
          >
            {user ? "Xem lộ trình học tập" : "Đăng nhập ngay"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
