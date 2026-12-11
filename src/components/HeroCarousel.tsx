"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface HeroCourseInfo {
  slug: string;
  title: string;
  category: string;
  chaptersCount: number;
  lessonsCount: number;
  doneCount: number;
  pct: number;
}

interface HeroCarouselProps {
  user: { name: string } | null;
  featuredCourse: HeroCourseInfo | null;
  tradeCourse: HeroCourseInfo | null;
}

export function HeroCarousel({ user, featuredCourse, tradeCourse }: HeroCarouselProps) {
  const [slide, setSlide] = useState(0);
  const totalSlides = 2;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6">
      <div className="relative">
        {/* Slide 0: Flagship NVBH + 7 Roles Enterprise */}
        {slide === 0 ? (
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
                        {featuredCourse.pct > 0 ? "Tiếp tục học" : "Vào học ngay"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <div className="mx-auto aspect-square w-40 overflow-hidden rounded-full border-4 border-white/25 shadow-lg sm:w-full sm:max-w-[200px]">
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
                    Tiến độ: {featuredCourse.doneCount}/{featuredCourse.lessonsCount} bài
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white"
                      style={{ width: `${featuredCourse.pct}%` }}
                    />
                  </div>
                  <span className="font-bold text-white">{featuredCourse.pct}%</span>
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
        ) : (
          /* Slide 1: Trade Marketing Excellence + Coaching & QR Verification */
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
            <div className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2942] via-[#133A5E] to-[#0056D2] p-5 text-white sm:p-8 lg:col-span-6">
              <div className="grid items-center gap-5 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <span className="inline-block rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                    Chương trình 8 buổi • 24 giờ học
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-[30px]">
                    Data-Driven Trade Marketing Excellence
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-blue-100">
                    Làm chủ dữ liệu Sell-in/Sell-out DMS, tối ưu Assortment/MSL, độ phủ RTM và ROI khuyến mãi.
                  </p>
                  <div className="mt-5">
                    <Link
                      href={tradeCourse ? `/courses/${tradeCourse.slug}` : "/?category=Trade%20Marketing%20%26%20Data"}
                      className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-bold text-[#0F2942] shadow-xs transition hover:bg-blue-50"
                    >
                      Xem đề cương 8 buổi
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
                <div className="sm:col-span-5">
                  <div className="mx-auto aspect-square w-40 overflow-hidden rounded-full border-4 border-white/25 shadow-lg sm:w-full sm:max-w-[200px]">
                    <img
                      src="/images/cj-team-2.jpg"
                      alt="Trade Marketing Workshop CJ Foods"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E3E7ED] bg-[#EDF3FC] p-5 sm:p-8 lg:col-span-6">
              <div className="grid items-center gap-5 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <span className="inline-block rounded bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0056D2]">
                    Coaching &amp; Thực thi hiện trường
                  </span>
                  <h2 className="mt-2 text-xl font-extrabold leading-tight tracking-tight text-[#1F1F1F] sm:text-[28px]">
                    Phát triển Năng lực GSBH &amp; Quản lý Vùng
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#525D6A]">
                    Ứng dụng quy trình Coaching ABCD (Am hiểu • Bàn bạc • Chỉ dẫn • Đánh giá) nâng cao hiệu suất đội ngũ GT/MT.
                  </p>
                  <div className="mt-5">
                    <Link
                      href="/?category=Qu%E1%BA%A3n%20l%C3%BD%20%26%20Coaching"
                      className="inline-flex items-center gap-2 rounded-md bg-[#0056D2] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#00419E]"
                    >
                      Khám phá chuyên đề
                      <ArrowLeft className="hidden" />
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
                <div className="sm:col-span-5">
                  <div className="overflow-hidden rounded-xl border border-white shadow-sm">
                    <img
                      src="/images/cj-team-8.jpg"
                      alt="Phát triển năng lực GSBH GT CJ Foods"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Coursera Carousel Controls */}
        <div className="mt-4 flex items-center justify-between">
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
