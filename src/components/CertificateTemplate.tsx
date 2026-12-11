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
  haiSignedDate?: string | null;
  datSignedDate?: string | null;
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
  haiSignedDate,
  datSignedDate,
}: CertificateTemplateProps) {
  const { main: courseMain, sub: courseSub } = splitCourseTitle(courseTitle);

  return (
    <div
      className={`${
        printable ? "cj-certificate-print-root " : ""
      }relative mx-auto flex w-full max-w-[760px] flex-col justify-between overflow-hidden rounded-2xl border-[10px] border-[#0F2942] bg-white p-5 shadow-xl sm:aspect-[297/210] sm:p-8 print:rounded-none print:border-[8px] print:shadow-none`}
    >
      {/* Inner Gold Academic Frame */}
      <div className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#C5A453]/70" />

      <div className="relative z-10 flex h-full flex-col justify-between">
        {/* 01. Header: Brand (Left) + Completion Badge & QR (Right) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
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

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-amber-800">
              <Award className="h-4 w-4 text-amber-600" />
              CHỨNG NHẬN HOÀN THÀNH
            </div>
            <CertificateQrCode certCode={certCode} />
          </div>
        </div>

        {/* 02. Main Content (Hero Focus on Learner & Course) */}
        <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <p className="font-serif text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-400">
            Certificate of Completion
          </p>

          <p className="mt-2.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Trân trọng chứng nhận học viên
          </p>

          <h1 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
            {learnerName}
          </h1>

          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-0.5 text-[11px] font-semibold text-slate-700">
            <span>Team / Bộ phận:</span>
            <span className="font-bold text-[#0056D2]">{team}</span>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Đã hoàn thành xuất sắc chương trình đào tạo nội bộ
          </p>

          <div className="mx-auto mt-1.5 max-w-xl">
            <h2 className="text-base font-bold leading-snug text-[#0056D2] sm:text-lg">
              {courseMain}
            </h2>
            {courseSub && (
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                {courseSub}
              </p>
            )}
          </div>

          {typeof score === "number" && (
            <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Kết quả đánh giá: {score}% (ĐẠT CHUẨN)
            </div>
          )}
        </div>

        {/* 03. Compact Signatures & 04. Unified Footer Bar */}
        <div className="border-t border-slate-200 pt-4">
          <div className="mx-auto grid max-w-lg grid-cols-2 gap-6 sm:gap-10">
            <div className="flex flex-col items-center text-center">
              {haiSignedDate ? (
                <span className="mb-1.5 inline-flex items-center gap-1 rounded border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Signed • {haiSignedDate}
                </span>
              ) : (
                <span className="mb-1.5 inline-flex items-center gap-1 rounded border border-dashed border-slate-300 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                  Chờ Lê Phúc Hải duyệt
                </span>
              )}
              <div className="w-36 border-t border-slate-300 pt-1 text-xs font-bold text-[#0F2942] sm:w-40">
                Lê Phúc Hải
              </div>
              <div className="text-[10px] font-medium text-slate-500">
                Head of Sales Academy
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              {datSignedDate ? (
                <span className="mb-1.5 inline-flex items-center gap-1 rounded border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Signed • {datSignedDate}
                </span>
              ) : (
                <span className="mb-1.5 inline-flex items-center gap-1 rounded border border-dashed border-slate-300 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                  Chờ Nguyễn Tuấn Đạt duyệt
                </span>
              )}
              <div className="w-36 border-t border-slate-300 pt-1 text-xs font-bold text-[#0F2942] sm:w-40">
                Nguyễn Tuấn Đạt
              </div>
              <div className="text-[10px] font-medium text-slate-500">
                Head of Sales Strategy
              </div>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-lg bg-slate-50 px-3 py-1.5 text-[10px] text-slate-500">
            <span>
              Ngày cấp: <strong className="text-slate-700">{issuedDate}</strong>
            </span>
            <span className="text-slate-300">•</span>
            <span className="font-mono text-slate-500">
              Certificate ID: {certCode}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
