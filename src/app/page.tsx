import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getCachedCatalog } from "@/lib/catalog";
import { ensureEnrollmentTable } from "@/lib/enrollments";
import { HeroCarousel } from "@/components/HeroCarousel";
import {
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

  if (user) {
    await ensureEnrollmentTable();
  }

  const [courses, userProgress, userAttempts, userEnrollments, userAssignments] = await Promise.all([
    getCachedCatalog(),
    user
      ? prisma.lessonProgress.findMany({
          where: { userId: user.id },
          select: {
            lessonId: true,
            watchedSec: true,
            isCompleted: true,
            lastWatchedAt: true,
          },
          orderBy: { lastWatchedAt: "desc" },
        })
      : Promise.resolve([]),
    user
      ? prisma.quizAttempt.findMany({
          where: { userId: user.id, passed: true },
          select: { quizId: true },
        })
      : Promise.resolve([]),
    user
      ? prisma.courseEnrollment.findMany({
          where: { userId: user.id },
          select: { courseId: true, source: true },
        })
      : Promise.resolve([]),
    user
      ? prisma.courseAssignment.findMany({
          where: {
            OR: [
              { targetType: "USER", userId: user.id },
              { targetType: "ROLE", targetRole: user.jobRole },
              { targetType: "ROLE", targetRole: "ALL" },
            ],
          },
          select: { courseId: true, targetType: true, targetRole: true, isRequired: true },
        })
      : Promise.resolve([]),
  ]);

  const isFlagship = (c: (typeof courses)[number]) =>
    c.slug === "ngay-ban-hang-thanh-cong-nvbh-cj-foods" ||
    c.chapters.some((ch) =>
      ch.lessons.some((l) => l.videoUrl.includes("r2.dev"))
    );

  const completedSet = new Set(
    userProgress.filter((p) => p.isCompleted).map((p) => p.lessonId)
  );
  const passedQuizSet = new Set(userAttempts.map((a) => a.quizId));
  const enrolledCourseSet = new Set(userEnrollments.map((e) => e.courseId));
  const assignedCourseMap = new Map(
    userAssignments.map((a) => [a.courseId, a])
  );

  // Build personalized Resume Lesson from user's most recent in-progress lesson
  let resumeLesson: {
    courseSlug: string;
    courseTitle: string;
    lessonId: string;
    lessonTitle: string;
    watchedSec: number;
    progressPct: number;
  } | null = null;

  if (user && userProgress.length > 0) {
    const latestProgress =
      userProgress.find((p) => !p.isCompleted) || userProgress[0];
    if (latestProgress) {
      for (const c of courses) {
        const lessons = c.chapters.flatMap((ch) => ch.lessons);
        const found = lessons.find((l) => l.id === latestProgress.lessonId);
        if (found) {
          const done = lessons.filter((l) => completedSet.has(l.id)).length;
          const pct =
            lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
          resumeLesson = {
            courseSlug: c.slug,
            courseTitle: c.title,
            lessonId: found.id,
            lessonTitle: found.title,
            watchedSec: latestProgress.watchedSec,
            progressPct: pct,
          };
          break;
        }
      }
    }
  }

  const categories = ["ALL", ...Array.from(new Set(courses.map((c) => c.category)))];

  const filteredCourses = courses.filter((c) => {
    const matchCat = activeCat === "ALL" || c.category === activeCat;
    const matchQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const toHeroInfo = (c: (typeof courses)[number] | undefined | null) => {
    if (!c) return null;
    const lessons = c.chapters.flatMap((ch) => ch.lessons);
    const doneCount = lessons.filter((l) => completedSet.has(l.id)).length;
    const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;
    return {
      slug: c.slug,
      title: c.title,
      category: c.category,
      chaptersCount: c.chapters.length,
      lessonsCount: lessons.length,
      doneCount,
      pct,
    };
  };

  const featuredCourse = toHeroInfo(courses[0]);
  const tradeCourse = toHeroInfo(courses.find((c) => c.slug.includes("trade-marketing")));

  // Ensure exact 2 items per column so all 3 pastel-blue boxes align evenly
  const padToTwo = (list: typeof courses, excludeIds: Set<string>) => {
    const res = [...list].slice(0, 2);
    for (const c of courses) {
      if (res.length >= 2) break;
      if (!res.some((x) => x.id === c.id) && !excludeIds.has(c.id)) {
        res.push(c);
      }
    }
    for (const c of courses) {
      if (res.length >= 2) break;
      if (!res.some((x) => x.id === c.id)) res.push(c);
    }
    return res;
  };

  const col1Raw = courses.filter(
    (c) => isFlagship(c) || c.slug.includes("ban-hang") || c.slug.includes("san-pham")
  );
  const col1Courses = padToTwo(col1Raw, new Set());
  const used1 = new Set(col1Courses.map((c) => c.id));

  const col2Raw = courses.filter(
    (c) => !used1.has(c.id) && (c.slug.includes("trade-marketing") || c.slug.includes("ai-transformation"))
  );
  const col2Courses = padToTwo(col2Raw, used1);
  const used12 = new Set([...used1, ...col2Courses.map((c) => c.id)]);

  const col3Raw = courses.filter((c) => !used12.has(c.id));
  const col3Courses = padToTwo(col3Raw, used12);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      {/* Interactive Coursera-Style Dual Promo Hero Carousel */}
      <HeroCarousel
        user={user ? { name: user.name } : null}
        featuredCourse={featuredCourse}
        tradeCourse={tradeCourse}
        resumeLesson={resumeLesson}
      />

      {/* Coursera "New and popular" 3-Column Equal-Height Pastel-Blue Cards */}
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
              items: col2Courses,
              offset: 2,
            },
            {
              heading: "Quản lý & Thực thi",
              href: "/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching",
              items: col3Courses,
              offset: 4,
            },
          ].map((group) => (
            <div
              key={group.heading}
              className="flex flex-col rounded-2xl bg-[#EDF3FC] p-4"
            >
              <Link
                href={group.href}
                className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#1F1F1F] hover:text-[#0056D2]"
              >
                {group.heading}
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-3">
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

      {/* Coursera-Style Explore Roles & Full Filterable Catalog */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold text-[#1F1F1F] sm:text-2xl">
              Toàn bộ Chương trình Đào tạo ({filteredCourses.length})
            </h2>
            <p className="mt-0.5 text-sm text-[#525D6A]">
              Chọn chuyên đề phù hợp với vai trò của bạn tại CJ Foods Việt Nam
            </p>
          </div>
        </div>

        {/* Horizontal Scrollable Role/Category Tabs */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeCat === cat
                  ? "bg-[#0056D2] text-white"
                  : "border border-[#D8DFE8] bg-white text-[#1F1F1F] hover:border-[#0056D2] hover:text-[#0056D2]"
              }`}
            >
              {cat === "ALL" ? "Tất cả" : cat}
            </Link>
          ))}
        </div>

        {/* Clean, Restrained Coursera Course Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course, idx) => {
            const allLessons = course.chapters.flatMap((ch) => ch.lessons);
            const totalLessons = allLessons.length;
            const doneLessons = allLessons.filter((l) => completedSet.has(l.id)).length;
            const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
            const totalMin = Math.max(
              1,
              Math.round(allLessons.reduce((a, l) => a + l.durationSec, 0) / 60)
            );
            const attachCount = allLessons.reduce((a, l) => a + l._count.attachments, 0);
            const quizPassed = course.quizzes.some((qz) => passedQuizSet.has(qz.id));
            const flagship = isFlagship(course);
            const coverSrc = getCourseCover(course.slug, course.category, course.thumbnailUrl, idx);

            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE3EC] bg-white shadow-2xs transition-shadow duration-200 hover:border-[#0056D2]/50 hover:shadow-md"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                  <img
                    src={coverSrc}
                    alt={course.title}
                    loading="lazy"
                    decoding="async"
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
                    ) : assignedCourseMap.has(course.id) ? (
                      <span className="rounded bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-[#0F2942] shadow-xs">
                        {assignedCourseMap.get(course.id)?.targetType === "ROLE"
                          ? `Chỉ định (${assignedCourseMap.get(course.id)?.targetRole})`
                          : "Admin chỉ định"}
                      </span>
                    ) : enrolledCourseSet.has(course.id) ? (
                      <span className="rounded bg-emerald-600/95 px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
                        Đã đăng ký
                      </span>
                    ) : flagship ? (
                      <span className="rounded bg-[#0056D2] px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
                        Khóa học thực tế
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center gap-2">
                    <div className="flex h-5 w-5 items-center justify-center rounded border border-slate-200 bg-white p-0.5">
                      <img src="/cj-logo.svg" alt="CJ Foods" className="h-3.5 w-auto" />
                    </div>
                    <span className="text-xs font-medium text-[#525D6A]">
                      CJ Foods Việt Nam
                    </span>
                  </div>

                  <h3 className="mt-2 line-clamp-2 flex-1 text-[16px] font-bold leading-snug text-[#1F1F1F] group-hover:text-[#0056D2]">
                    {course.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#525D6A]">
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

                  <div className="mt-3.5 border-t border-slate-100 pt-3">
                    <div className="mb-1 flex items-center justify-between text-[11px]">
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
