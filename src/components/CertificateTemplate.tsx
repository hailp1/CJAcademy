import { Award, ShieldCheck } from "lucide-react";

export interface CertificateTemplateProps {
  learnerName: string;
  team: string;
  courseTitle: string;
  issuedDate: string;
  certCode?: string;
  score?: number;
}

export function CertificateTemplate({
  learnerName,
  team,
  courseTitle,
  issuedDate,
  certCode = "CJA-AUTO-SAMPLE",
  score,
}: CertificateTemplateProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border-[10px] border-[#0F2942] bg-white p-6 shadow-xl sm:p-12 print:rounded-none print:border-[8px] print:shadow-none">
      {/* Inner Gold Academic Frame */}
      <div className="pointer-events-none absolute inset-2.5 rounded-lg border-2 border-amber-400/70" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#0056D2]/5" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-amber-500/10" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-3">
            <img src="/cj-logo.svg" alt="CJ Foods" className="h-11 w-auto" />
            <div>
              <div className="text-xl font-extrabold tracking-tight text-[#0F2942]">
                Foods <span className="text-[#0056D2]">Academy</span>
              </div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                CJ Foods Việt Nam
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-amber-800">
            <Award className="h-4 w-4 text-amber-600" />
            CHỨNG NHẬN HOÀN THÀNH
          </div>
        </div>

        {/* Body */}
        <div className="py-8 text-center sm:py-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-slate-400">
            Certificate of Completion
          </p>
          <p className="mt-4 text-sm font-medium text-slate-500">
            Trân trọng chứng nhận học viên
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-4xl">
            {learnerName}
          </h1>

          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1 text-xs font-bold text-slate-700">
            <span>Team / Bộ phận:</span>
            <span className="text-[#0056D2]">{team}</span>
          </div>

          <p className="mt-6 text-sm text-slate-600">
            Đã hoàn thành xuất sắc chương trình đào tạo nội bộ
          </p>

          <h2 className="mx-auto mt-2 max-w-2xl text-xl font-extrabold leading-snug text-[#0056D2] sm:text-2xl">
            {courseTitle}
          </h2>

          {typeof score === "number" && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 sm:text-sm">
              <ShieldCheck className="h-5 w-5" />
              Kết quả đánh giá: {score}% (ĐẠT CHUẨN)
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row">
          <div className="text-center sm:text-left">
            <div>
              Ngày cấp bằng:{" "}
              <strong className="text-slate-900">{issuedDate}</strong>
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-400">
              Mã xác thực: {certCode}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-50 text-amber-600">
              <Award className="h-6 w-6" />
            </div>
            <div className="text-left">
              <div className="text-sm font-extrabold text-[#0F2942]">
                SE - CJ Foods VN
              </div>
              <div className="text-[11px] text-slate-500">
                Sales Excellence &amp; Capability Team
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
