import { Award, CheckCircle2, ShieldCheck } from "lucide-react";
import { CertificateQrCode } from "@/components/CertificateQrCode";

export interface CertificateTemplateProps {
  learnerName: string;
  team: string;
  courseTitle: string;
  issuedDate: string;
  certCode?: string;
  score?: number;
  printable?: boolean;
}

function splitCourseTitle(raw: string): { main: string; sub: string | null } {
  const match = raw.match(/^(.*?)\s*(\([^()]+\))\s*$/);
  if (match && match[1].trim()) {
    return { main: match[1].trim(), sub: match[2].trim() };
  }
  return { main: raw, sub: null };
}

export function CertificateTemplate({
  learnerName,
  team,
  courseTitle,
  issuedDate,
  certCode = "CJA-AUTO-SAMPLE",
  score,
  printable = true,
}: CertificateTemplateProps) {
  const { main: courseMain, sub: courseSub } = splitCourseTitle(courseTitle);

  return (
    <div
      className={`${
        printable ? "cj-certificate-print-root " : ""
      }relative overflow-hidden rounded-2xl border-[10px] border-[#0F2942] bg-white p-6 shadow-xl sm:p-10 print:rounded-none print:border-[8px] print:shadow-none`}
    >
      {/* Inner Gold Academic Frame */}
      <div className="pointer-events-none absolute inset-2.5 rounded-lg border-2 border-amber-400/70" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#0056D2]/5" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-52 w-52 rounded-full bg-amber-500/10" />

      <div className="relative z-10">
        {/* 01. Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <img src="/cj-logo.svg" alt="CJ Foods" className="h-10 w-auto" />
            <div>
              <div className="text-lg font-extrabold tracking-tight text-[#0F2942]">
                Foods <span className="text-[#0056D2]">Academy</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                CJ Foods Việt Nam
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-amber-800">
            <Award className="h-4 w-4 text-amber-600" />
            CHỨNG NHẬN HOÀN THÀNH
          </div>
        </div>

        {/* 02. Content Hierarchy */}
        <div className="py-7 text-center sm:py-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-slate-400">
            Certificate of Completion
          </p>

          <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
            Trân trọng chứng nhận học viên
          </p>

          {/* Second strongest focal point: Learner Name */}
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
            {learnerName}
          </h1>

          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-700">
            <span>Team / Bộ phận:</span>
            <span className="font-bold text-[#0056D2]">{team}</span>
          </div>

          <p className="mt-6 text-xs text-slate-500 sm:text-sm">
            Đã hoàn thành xuất sắc chương trình đào tạo nội bộ
          </p>

          {/* Balanced Course Title (EN main + VI subtitle in parentheses) */}
          <div className="mx-auto mt-2 max-w-2xl">
            <h2 className="text-lg font-bold leading-snug text-[#0056D2] sm:text-xl">
              {courseMain}
            </h2>
            {courseSub && (
              <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                {courseSub}
              </p>
            )}
          </div>

          {typeof score === "number" && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Kết quả đánh giá: {score}% (ĐẠT CHUẨN)
            </div>
          )}
        </div>

        {/* 03. Compact Symmetrical Signatures */}
        <div className="mt-2 border-t border-slate-200 pt-5">
          <div className="mx-auto grid max-w-xl grid-cols-2 gap-6 sm:gap-12">
            {/* Signer 1 */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 items-center justify-center">
                <span className="inline-flex items-center gap-1 rounded border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Signed • {issuedDate}
                </span>
              </div>
              <div className="w-40 border-t border-slate-300 pt-1.5 text-xs font-bold text-[#0F2942] sm:w-44">
                Lê Phúc Hải
              </div>
              <div className="text-[10px] font-medium text-slate-500">
                Head of Sales Academy
              </div>
            </div>

            {/* Signer 2 */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 items-center justify-center">
                <span className="inline-flex items-center gap-1 rounded border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Signed • {issuedDate}
                </span>
              </div>
              <div className="w-40 border-t border-slate-300 pt-1.5 text-xs font-bold text-[#0F2942] sm:w-44">
                Nguyễn Tuấn Đạt
              </div>
              <div className="text-[10px] font-medium text-slate-500">
                Head of Sales Strategy
              </div>
            </div>
          </div>

          {/* 04. Unified Footer Bar + QR Code */}
          <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5 sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-500 sm:justify-start">
              <span>
                Ngày cấp: <strong className="text-slate-700">{issuedDate}</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Đơn vị cấp: <strong className="text-[#0F2942]">SE - CJ Foods VN</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span className="font-mono text-[10px] text-slate-500">
                Mã xác thực: {certCode}
              </span>
            </div>

            <CertificateQrCode certCode={certCode} />
          </div>
        </div>
      </div>
    </div>
  );
}
