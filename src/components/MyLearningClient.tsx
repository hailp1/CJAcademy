"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Play,
  ShieldCheck,
  Target,
} from "lucide-react";

export interface RoadmapCourseCard {
  courseId: string;
  slug: string;
  title: string;
  category: string;
  coverSrc: string;
  sourceType: "REQUIRED_ASSIGNMENT" | "RECOMMENDED_ASSIGNMENT" | "SELF_ENROLLED";
  targetLabel: string;
  dueDate: string | null;
  deadlineStatus: "OVERDUE" | "URGENT" | "NORMAL" | null;
  daysLeft: number | null;
  completedLessons: number;
  totalLessons: number;
  progressPct: number;
  watchMin: number;
  nextLessonTitle: string | null;
  bestScore: number | null;
  passed: boolean;
  isCompletedCourse: boolean;
}

export interface MyCertificateItem {
  id: string;
  certCode: string;
  courseTitle: string;
  team: string;
  issuedDate: string;
  score: number | null;
  haiApprovedAt: string | null;
  datApprovedAt: string | null;
  courseSlug: string | null;
}

interface MyLearningClientProps {
  jobRole: string;
  assignedItems: RoadmapCourseCard[];
  selfEnrolledItems: RoadmapCourseCard[];
  certificates: MyCertificateItem[];
}

type LearningTab = "in_progress" | "completed" | "certificates";

export function MyLearningClient({
  jobRole,
  assignedItems,
  selfEnrolledItems,
  certificates,
}: MyLearningClientProps) {
  const allCourses = [...assignedItems, ...selfEnrolledItems];
  const inProgressAssigned = assignedItems.filter((c) => !c.isCompletedCourse);
  const inProgressSelf = selfEnrolledItems.filter((c) => !c.isCompletedCourse);
  const completedCourses = allCourses.filter((c) => c.isCompletedCourse);

  const inProgressCount = inProgressAssigned.length + inProgressSelf.length;

  const [activeTab, setActiveTab] = useState<LearningTab>("in_progress");

  const renderCourseCard = (item: RoadmapCourseCard, stepIndex?: number) => (
    <div
      key={item.courseId}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE3EC] bg-white shadow-2xs transition hover:border-[#0056D2]/50 hover:shadow-md sm:flex-row"
    >
      {/* Left 16:9 Real Cover */}
      <Link
        href={`/courses/${item.slug}`}
        className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-slate-100 sm:aspect-auto sm:w-56"
      >
        <img
          src={item.coverSrc}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {typeof stepIndex === "number" && (
          <span className="absolute left-2.5 top-2.5 rounded bg-[#0F2942]/90 px-2 py-0.5 text-[10px] font-bold text-white">
            Bước {stepIndex + 1}
          </span>
        )}
      </Link>

      {/* Center Content */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {item.sourceType === "REQUIRED_ASSIGNMENT" ? (
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                Bắt buộc
              </span>
            ) : item.sourceType === "RECOMMENDED_ASSIGNMENT" ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                Khuyến khích
              </span>
            ) : (
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                Tự học mở rộng
              </span>
            )}

            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0056D2]">
              {item.targetLabel}
            </span>

            {item.deadlineStatus === "OVERDUE" && item.dueDate && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                <AlertCircle className="h-3 w-3" />
                Quá hạn ({item.dueDate})
              </span>
            )}
            {item.deadlineStatus === "URGENT" && item.dueDate && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                <Clock className="h-3 w-3" />
                Còn {item.daysLeft} ngày ({item.dueDate})
              </span>
            )}
            {item.deadlineStatus === "NORMAL" && item.dueDate && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Hạn: {item.dueDate}
              </span>
            )}
          </div>

          <Link
            href={`/courses/${item.slug}`}
            className="text-base font-bold text-[#1F1F1F] hover:text-[#0056D2] sm:text-lg"
          >
            {item.title}
          </Link>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#525D6A]">
            <span>{item.category}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5 text-[#0056D2]" />
              {item.completedLessons}/{item.totalLessons} bài
            </span>
            <span>•</span>
            <span>Đã xem {item.watchMin} phút</span>
          </div>

          {item.nextLessonTitle && !item.isCompletedCourse && (
            <p className="mt-2 text-xs font-medium text-[#0056D2]">
              Bài tiếp theo: <span className="font-semibold">{item.nextLessonTitle}</span>
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-3">
            <div className="h-2 w-36 overflow-hidden rounded-full bg-slate-200 sm:w-44">
              <div
                className={`h-full rounded-full ${
                  item.isCompletedCourse ? "bg-emerald-600" : "bg-[#0056D2]"
                }`}
                style={{ width: `${item.progressPct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#0F2942]">{item.progressPct}%</span>
            {item.bestScore !== null && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  item.passed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                }`}
              >
                {item.passed ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                Quiz: {item.bestScore}%
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/courses/${item.slug}/learn`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#00419E]"
            >
              <Play className="h-3.5 w-3.5" />
              {item.isCompletedCourse
                ? "Xem lại"
                : item.progressPct > 0
                ? "Học tiếp"
                : "Bắt đầu học"}
            </Link>
            {item.passed && (
              <Link
                href={`/courses/${item.slug}/certificate`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              >
                <Award className="h-3.5 w-3.5" />
                Chứng chỉ
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Coursera-Style Tabs Bar */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-px">
        <button
          type="button"
          onClick={() => setActiveTab("in_progress")}
          className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "in_progress"
              ? "border-[#0056D2] text-[#0056D2]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Đang học ({inProgressCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("completed")}
          className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "completed"
              ? "border-[#0056D2] text-[#0056D2]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Đã hoàn thành ({completedCourses.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("certificates")}
          className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "certificates"
              ? "border-[#0056D2] text-[#0056D2]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Chứng chỉ của tôi ({certificates.length})
        </button>
      </div>

      {/* TAB 1: IN PROGRESS */}
      {activeTab === "in_progress" && (
        <div className="space-y-8">
          {/* Assigned Roadmap */}
          <div>
            <div className="mb-3">
              <h2 className="text-lg font-extrabold text-[#0F2942]">
                Lộ trình được giao ({jobRole})
              </h2>
              <p className="text-xs text-slate-500">
                Ưu tiên hoàn thành các khóa học bắt buộc và khóa sắp đến hạn trước.
              </p>
            </div>

            {inProgressAssigned.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <Target className="mx-auto h-9 w-9 text-slate-400" />
                <h3 className="mt-2.5 text-sm font-bold text-slate-800">
                  {assignedItems.length > 0
                    ? "Bạn đã hoàn thành toàn bộ khóa học được giao!"
                    : `Chưa có khóa học nào được gán cho vai trò ${jobRole}`}
                </h3>
                <Link
                  href="/"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white hover:bg-[#00419E]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Khám phá danh mục khóa học
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {inProgressAssigned.map((item, idx) => renderCourseCard(item, idx))}
              </div>
            )}
          </div>

          {/* Self-Enrolled Extra Courses */}
          {inProgressSelf.length > 0 && (
            <div>
              <div className="mb-3">
                <h2 className="text-lg font-extrabold text-[#0F2942]">
                  Khóa học Tự chọn đang theo học ({inProgressSelf.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Các khóa học bạn chủ động tham gia ngoài lộ trình bắt buộc.
                </p>
              </div>
              <div className="space-y-4">
                {inProgressSelf.map((item) => renderCourseCard(item))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: COMPLETED */}
      {activeTab === "completed" && (
        <div>
          {completedCourses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-sm font-bold text-slate-800">
                Chưa có khóa học nào hoàn thành 100%
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Hoàn thành toàn bộ bài giảng và đạt bài thi cuối khóa ≥ 80% để nhận chứng chỉ.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {completedCourses.map((item) => renderCourseCard(item))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CERTIFICATES */}
      {activeTab === "certificates" && (
        <div>
          {certificates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Award className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-sm font-bold text-slate-800">
                Bạn chưa có chứng chỉ nào được lưu
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Khi vượt qua bài kiểm tra cuối khóa, chứng chỉ kèm mã QR xác thực sẽ tự động lưu tại đây.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {certificates.map((cert) => {
                const fullyApproved = Boolean(cert.haiApprovedAt && cert.datApprovedAt);
                return (
                  <div
                    key={cert.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#DCE3EC] bg-white p-5 shadow-2xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0056D2]">
                          {cert.certCode}
                        </span>
                        {fullyApproved ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Đã ký duyệt đầy đủ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                            <Clock className="h-3.5 w-3.5" />
                            Đang chờ ký duyệt
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 text-base font-bold text-[#0F2942]">
                        {cert.courseTitle}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Ngày cấp: <strong className="text-slate-700">{cert.issuedDate}</strong>
                        {typeof cert.score === "number" ? ` • Điểm: ${cert.score}%` : ""}
                      </p>

                      <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px]">
                        <div>
                          <span className="text-slate-400">Lê Phúc Hải:</span>{" "}
                          <strong className={cert.haiApprovedAt ? "text-emerald-700" : "text-amber-700"}>
                            {cert.haiApprovedAt ? `Đã ký (${cert.haiApprovedAt})` : "Chờ duyệt"}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-400">Nguyễn Tuấn Đạt:</span>{" "}
                          <strong className={cert.datApprovedAt ? "text-emerald-700" : "text-amber-700"}>
                            {cert.datApprovedAt ? `Đã ký (${cert.datApprovedAt})` : "Chờ duyệt"}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                      <Link
                        href={`/certificates/${encodeURIComponent(cert.certCode)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0056D2] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#00419E]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Mở trang xác thực QR
                      </Link>
                      {cert.courseSlug && (
                        <Link
                          href={`/courses/${cert.courseSlug}/certificate`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Award className="h-3.5 w-3.5" />
                          In / Lưu PDF
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
