import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Layers,
  FileText,
  ArrowRight,
  Star,
} from "lucide-react";

export const dynamic = "force-dynamic";

function getCourseCover(slug: string, category: string, thumbnailUrl: string | null, idx: number): string {
  if (thumbnailUrl) return thumbnailUrl;
  const s = slug.toLowerCase();
  const c = category.toLowerCase();
  if (s.includes("ngay-ban-hang-thanh-cong")) return "/images/cover-nvbh.jpg";
  if (s.includes("trade-marketing") || c.includes("trade")) return "/images/cj-team-2.jpg";
  if (s.includes("ai-transformation") || c.includes("ai")) return "/images/cj-team-4.jpg";
  if (s.includes("coaching") || c.includes("coaching") || c.includes("quản lý")) return "/images/cj-team-8.jpg";
  if (s.includes("san-pham")) return "/images/cj-team-3.jpg";
  if (s.includes("kpi")) return "/images/cj-team-5.jpg";
  if (s.includes("lanh-tho")) return "/images/cj-team-1.jpg";
  const fallbacks = [
    "/images/cj-team-1.jpg",
    "/images/cj-team-2.jpg",
    "/images/cj-team-3.jpg",
    "/images/cj-team-4.jpg",
    "/images/cj-team-5.jpg",
    "/images/cj-team-6.jpg",
    "/images/cj-team-7.jpg",
    "/images/cj-team-8.jpg",
  ];
  return fallbacks[idx % fallbacks.length];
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

  // Group courses for Coursera-style "New and popular" 3-column pastel-blue cards
  const col1Courses = courses.filter(
    (c) =>
      isFlagship(c) ||
      c.slug.includes("ban-hang") ||
      c.slug.includes("san-pham")
  ).slice(0, 2);
  const col2Courses = courses.filter(
    (c) =>
      c.slug.includes("trade-marketing") ||
      c.slug.includes("ai-transformation")
  ).slice(0, 2);
  const col3Courses = courses.filter(
    (c) =>
      !col1Courses.some((x) => x.id === c.id) &&
      !col2Courses.some((x) => x.id === c.id)
  ).slice(0, 2);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      {/* Coursera-Style Dual Promo Hero Cards */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Left Blue Promo Banner */}
          <div className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0056D2] via-[#0B5FD9] to-[#1E73E8] p-5 text-white sm:p-8 lg:col-span-6">
            <div className="grid items-center gap-5 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-[32px]">
                  {user
                    ? `Chào ${user.name}, sẵn sàng bứt phá doanh số`
                    : "Học thực chiến, nâng chuẩn đội ngũ CJ Foods"}
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-blue-100">
                  {featuredCourse
                    ? `Khóa học chủ đạo: ${featuredCourse.title}`
                    : "Đào tạo thực địa GT/MT, Trade Marketing & Quản lý vùng chuẩn hóa."}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {featuredCourse && (
                    <Link
                      href={`/courses/${featuredCourse.slug}/learn`}
                      className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-bold text-[#0056D2] shadow-xs transition hover:bg-blue-50"
                    >
                      {featuredPct > 0 ? "Tiếp tục học" : "Vào học ngay"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Real CJ Team Photo Cutout */}
              <div className="sm:col-span-5">
                <div className="mx-auto aspect-square w-44 overflow-hidden rounded-full border-4 border-white/25 shadow-lg sm:w-full sm:max-w-[210px]">
                  <img
                    src="/images/cj-team-7.jpg"
                    alt="Đội ngũ CJ Foods Việt Nam"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {user && featuredCourse && (
              <div className="mt-4 flex items-center gap-3 rounded-lg bg-white/10 px-3.5 py-2 text-xs">
                <span className="font-semibold text-blue-100">
                  Tiến độ khóa chủ đạo: {featuredDone}/{featuredLessons.length} bài
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-white"
                    style={{ width: `${featuredPct}%` }}
                  />
                </div>
                <span className="font-bold text-white">{featuredPct}%</span>
              </div>
            )}
          </div>

          {/* Right Light Enterprise Promo Banner */}
          <div className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E3E7ED] bg-[#F2F4F7] p-5 sm:p-8 lg:col-span-6">
            <div className="grid items-center gap-5 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <h2 className="text-xl font-extrabold leading-tight tracking-tight text-[#1F1F1F] sm:text-[28px]">
                  Chuẩn hóa năng lực toàn hệ thống Sales &amp; Trade
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#525D6A]">
                  Đồng bộ quy trình thực thi cho 7 vai trò: SM, SS, ASM, KAM, RSM, Trade &amp; SO kèm chứng chỉ xác thực QR.
                </p>

                <div className="mt-5">
                  <Link
                    href={user ? "/my-learning" : "/login"}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0056D2] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00419E]"
                  >
                    {user ? "Xem lộ trình của tôi" : "Đăng nhập nội bộ"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Coursera-style 3x2 Competency / System Grid */}
              <div className="grid grid-cols-3 gap-2 sm:col-span-5 sm:grid-cols-2">
                {[
                  { label: "DMS", sub: "Phân phối" },
                  { label: "RTM", sub: "Độ phủ" },
                  { label: "Coach", sub: "ABCD" },
                  { label: "SNS", sub: "Insights" },
                  { label: "GT / MT", sub: "Thực địa" },
                  { label: "KPI", sub: "Hiệu suất" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col items-center justify-center rounded-lg border border-slate-200/80 bg-white px-2 py-2.5 text-center shadow-2xs"
                  >
                    <span className="text-xs font-extrabold text-[#0F2942]">{item.label}</span>
                    <span className="text-[10px] font-medium text-slate-500">{item.sub}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Indicator Dots (Coursera aesthetic) */}
        <div className="mt-4 flex items-center gap-1.5">
          <span className="h-1.5 w-6 rounded-full bg-[#0056D2]" />
          <span className="h-1.5 w-2 rounded-full bg-slate-300" />
          <span className="h-1.5 w-2 rounded-full bg-slate-300" />
        </div>
      </section>

      {/* Coursera "New and popular" 3-Column Pastel-Blue Grouped Section */}
      <section className="mx-auto max-w-7xl px-4 pt-9 sm:px-6">
        <h2 className="text-xl font-bold text-[#1F1F1F] sm:text-2xl">
          Khóa học nổi bật &amp; Mới cập nhật
        </h2>

        <div className="mt-4 grid gap-5 lg:grid-cols-3">
          {[
            {
              heading: "Khóa học chủ đạo",
              href: "/?category=ALL",
              items: col1Courses,
              offset: 0,
            },
            {
              heading: "Mới cập nhật",
              href: "/?category=Trade%20Marketing%20%26%20Data",
              items: col2Courses.length > 0 ? col2Courses : courses.slice(1, 3),
              offset: 2,
            },
            {
              heading: "Quản lý & Thực thi",
              href: "/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching",
              items: col3Courses.length > 0 ? col3Courses : courses.slice(3, 5),
              offset: 4,
            },
          ].map((group) => (
            <div
              key={group.heading}
              className="rounded-2xl bg-[#EDF3FC] p-4"
            >
              <Link
                href={group.href}
                className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#1F1F1F] hover:text-[#0056D2]"
              >
                {group.heading}
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="space-y-3">
                {group.items.map((course, i) => {
                  const thumb = getCourseCover(
                    course.slug,
                    course.category,
                    course.thumbnailUrl,
                    group.offset + i
                  );
                  return (
                    <Link
                      key={course.id}
                      href={`/courses/${course.slug}`}
                      className="group flex items-center gap-3 rounded-xl bg-white p-2.5 shadow-2xs transition hover:shadow-md"
                    >
                      <img
                        src={thumb}
                        alt={course.title}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <img src="/cj-logo.svg" alt="CJ" className="h-3.5 w-auto" />
                          <span className="text-[11px] font-medium text-[#525D6A]">
                            CJ Foods VN
                          </span>
                        </div>
                        <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-[#1F1F1F] group-hover:text-[#0056D2]">
                          {course.title}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#525D6A]">
                          <span>Khóa học ({course.chapters.length} chương)</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 font-semibold text-[#1F1F1F]">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            4.9
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full Filterable Catalog */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1F1F1F] sm:text-2xl">
              Toàn bộ Chương trình Đào tạo ({filteredCourses.length})
            </h2>
            <p className="mt-0.5 text-sm text-[#525D6A]">
              Hình ảnh thực tế từ các buổi đào tạo &amp; thực địa của đội ngũ CJ Foods Việt Nam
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
            const flagship = isFlagship(course);
            const coverSrc = getCourseCover(course.slug, course.category, course.thumbnailUrl, idx);

            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE3EC] bg-white shadow-xs transition-all duration-200 hover:border-[#0056D2]/50 hover:shadow-md"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                  <img
                    src={coverSrc}
                    alt={course.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-3 top-3">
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

                <div className="flex flex-1 flex-col p-5">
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
