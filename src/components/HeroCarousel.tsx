"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface HeroCourseInfo {
  slug: string;
  title: string;
  category: string;
  chaptersCount: number;
  lessonsCount: number;
  doneCount: number;
  pct: number;
}

interface ResumeLessonInfo {
  courseSlug: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  watchedSec: number;
  progressPct: number;
}

interface HeroCarouselProps {
  user: { name: string } | null;
  featuredCourse: HeroCourseInfo | null;
  tradeCourse: HeroCourseInfo | null;
  resumeLesson?: ResumeLessonInfo | null;
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function HeroCarousel({
  user,
  featuredCourse,
  tradeCourse,
  resumeLesson,
}: HeroCarouselProps) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const totalSlides = 2;

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % totalSlides);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, totalSlides]);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6">
      <div
        className="relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {slide === 0 ? (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left Coursera Blue Banner — Mobile Top Photo + Desktop Edge-Fade */}
            <div className="relative flex min-w-0 flex-col justify-center overflow-hidden rounded-2xl bg-[#0056D2] text-white sm:min-h-[260px] lg:col-span-6">
              {/* Mobile Top Photo */}
              <div className="relative h-40 w-full sm:hidden">
                <img
                  src="/images/cj-team-7.jpg"
                  alt="Đội ngũ CJ Foods Việt Nam"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0056D2] via-[#0056D2]/30 to-transparent" />
              </div>

              {/* Desktop Right Edge-Fade Photo */}
              <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] sm:block">
                <img
                  src="/images/cj-team-7.jpg"
                  alt="Đội ngũ CJ Foods Việt Nam"
                  className="h-full w-full object-cover object-center opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0056D2] via-[#0056D2]/70 to-transparent" />
              </div>

              <div className="relative z-10 max-w-md px-5 pb-6 pt-2 sm:p-9">
                <h1 className="text-xl font-extrabold leading-[1.2] tracking-tight sm:text-[32px]">
                  {user
                    ? `Chào ${user.name}, tiếp tục học tập`
                    : "Học thực chiến, nâng chuẩn đội ngũ CJ Foods"}
                </h1>
                {resumeLesson ? (
                  <div className="mt-2.5 rounded-lg bg-white/15 px-3.5 py-2.5 backdrop-blur-xs">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-100">
                      Đang học dở ({resumeLesson.progressPct}%)
                      {resumeLesson.watchedSec > 5 ? ` • Dừng ở ${formatSec(resumeLesson.watchedSec)}` : ""}
                    </div>
                    <div className="mt-0.5 truncate text-xs font-bold text-white sm:text-sm">
                      {resumeLesson.courseTitle}
                    </div>
                    <div className="truncate text-[11px] text-blue-100">
                      Bài: {resumeLesson.lessonTitle}
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-blue-100 sm:mt-3 sm:text-sm">
                    {featuredCourse
                      ? featuredCourse.title
                      : "Chương trình đào tạo thực địa GT/MT & Trade Marketing chuẩn hóa."}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-5">
                  {resumeLesson ? (
                    <Link
                      href={`/courses/${resumeLesson.courseSlug}/learn?lesson=${resumeLesson.lessonId}`}
                      className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-xs font-bold text-[#0056D2] shadow-xs transition hover:bg-blue-50 sm:px-5 sm:py-2.5 sm:text-sm"
                    >
                      Học tiếp bài đang dở
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    featuredCourse && (
                      <Link
                        href={`/courses/${featuredCourse.slug}/learn`}
                        className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-xs font-bold text-[#0056D2] shadow-xs transition hover:bg-blue-50 sm:px-5 sm:py-2.5 sm:text-sm"
                      >
                        {featuredCourse.pct > 0 ? "Tiếp tục học" : "Vào học ngay"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Right Clean Coursera Enterprise Banner — Hidden on small mobile to avoid stacked clutter */}
            <div className="relative hidden min-h-[260px] min-w-0 items-center overflow-hidden rounded-2xl border border-[#E3E7ED] bg-[#F4F6F9] lg:col-span-6 lg:flex">
              <div className="pointer-events-none absolute inset-y-0 right-0 w-[48%]">
                <img
                  src="/images/cj-team-4.jpg"
                  alt="Đào tạo Sales & Trade CJ Foods"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#F4F6F9] via-[#F4F6F9]/80 to-transparent" />
              </div>

              <div className="relative z-10 max-w-md p-9">
                <h2 className="text-[28px] font-extrabold leading-[1.2] tracking-tight text-[#1F1F1F]">
                  Chuẩn hóa năng lực toàn hệ thống Sales &amp; Trade
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#525D6A]">
                  Lộ trình chuyên sâu cho 7 vai trò (SM, SS, ASM, KAM, RSM, Trade, SO) kèm chứng chỉ xác thực QR.
                </p>

                <div className="mt-6">
                  <Link
                    href={user ? "/my-learning" : "/login"}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0056D2] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00419E]"
                  >
                    {user ? "Xem lộ trình của tôi" : "Đăng nhập nội bộ"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Slide 1: Trade Marketing Excellence + Coaching ABCD */
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="relative flex min-w-0 flex-col justify-center overflow-hidden rounded-2xl bg-[#0F2942] text-white sm:min-h-[260px] lg:col-span-6">
              {/* Mobile Top Photo */}
              <div className="relative h-40 w-full sm:hidden">
                <img
                  src="/images/cj-team-2.jpg"
                  alt="Trade Marketing Workshop CJ Foods"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2942] via-[#0F2942]/30 to-transparent" />
              </div>

              {/* Desktop Right Edge-Fade Photo */}
              <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] sm:block">
                <img
                  src="/images/cj-team-2.jpg"
                  alt="Trade Marketing Workshop CJ Foods"
                  className="h-full w-full object-cover object-center opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/75 to-transparent" />
              </div>

              <div className="relative z-10 max-w-md px-5 pb-6 pt-2 sm:p-9">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 sm:text-[11px]">
                  8 buổi thực hành • 24 giờ học
                </span>
                <h2 className="mt-1.5 text-xl font-extrabold leading-[1.2] tracking-tight sm:mt-2 sm:text-[28px]">
                  Data-Driven Trade Marketing Excellence
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:mt-2.5 sm:text-sm">
                  Phân tích dữ liệu DMS/RTM/SNS, tối ưu danh mục MSL, độ phủ phân phối và hiệu quả Trade Promotion.
                </p>
                <div className="mt-4 sm:mt-6">
                  <Link
                    href={tradeCourse ? `/courses/${tradeCourse.slug}` : "/?category=Trade%20Marketing%20%26%20Data"}
                    className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-xs font-bold text-[#0F2942] transition hover:bg-blue-50 sm:px-5 sm:py-2.5 sm:text-sm"
                  >
                    Xem đề cương 8 buổi
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative hidden min-h-[260px] min-w-0 items-center overflow-hidden rounded-2xl border border-[#E3E7ED] bg-[#EDF3FC] lg:col-span-6 lg:flex">
              <div className="pointer-events-none absolute inset-y-0 right-0 w-[48%]">
                <img
                  src="/images/cj-team-8.jpg"
                  alt="Phát triển năng lực GSBH GT CJ Foods"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#EDF3FC] via-[#EDF3FC]/80 to-transparent" />
              </div>

              <div className="relative z-10 max-w-md p-9">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                  Coaching &amp; Thực thi hiện trường
                </span>
                <h2 className="mt-2 text-[28px] font-extrabold leading-[1.2] tracking-tight text-[#1F1F1F]">
                  Phát triển Năng lực GSBH &amp; Quản lý Vùng
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#525D6A]">
                  Ứng dụng quy trình Coaching ABCD (Am hiểu • Bàn bạc • Chỉ dẫn • Đánh giá) nâng cao hiệu suất đội ngũ GT/MT.
                </p>
                <div className="mt-6">
                  <Link
                    href="/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching"
                    className="inline-flex items-center gap-2 rounded-md bg-[#0056D2] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00419E]"
                  >
                    Khám phá chuyên đề
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Coursera Carousel Controls */}
        <div className="mt-3.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlide(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  slide === idx ? "w-7 bg-[#0056D2]" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Slide trước"
              onClick={() => setSlide((prev) => (prev - 1 + totalSlides) % totalSlides)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#0056D2] hover:text-[#0056D2]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Slide tiếp theo"
              onClick={() => setSlide((prev) => (prev + 1) % totalSlides)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#0056D2] hover:text-[#0056D2]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
