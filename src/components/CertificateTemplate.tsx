import { Award, CheckCircle2, ShieldCheck } from "lucide-react";

export interface CertificateTemplateProps {
  learnerName: string;
  team: string;
  courseTitle: string;
  issuedDate: string;
  certCode?: string;
  score?: number;
  printable?: boolean;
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
  return (
    <div
      className={`${
        printable ? "cj-certificate-print-root " : ""
      }relative overflow-hidden rounded-2xl border-[10px] border-[#0F2942] bg-white p-6 shadow-xl sm:p-12 print:rounded-none print:border-[8px] print:shadow-none`}
    >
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
          <div className="mt-4 border-t border-slate-200 pt-6 text-xs text-slate-500">
            <div className="grid grid-cols-1 items-end gap-6 sm:grid-cols-3">
              {/* Left: Issue Date, Code & Seal */}
              <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-50 text-amber-600">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold text-[#0F2942]">
                      SE - CJ Foods VN
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Sales Excellence &amp; Capability
                    </div>
                  </div>
                </div>
                <div className="mt-1">
                  Ngày cấp bằng:{" "}
                  <strong className="text-slate-900">{issuedDate}</strong>
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  Mã xác thực: {certCode}
                </div>
              </div>

              {/* Signature 1: Lê Phúc Hải */}
              <div className="flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-bold tracking-wide text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  SIGNED
                </div>
                <div className="mt-1.5 font-mono text-[10px] text-slate-400">
                  Digitally Signed • {issuedDate}
                </div>
                <div className="mt-2 w-full max-w-[210px] border-t border-slate-300 pt-1.5 text-sm font-extrabold text-[#0F2942]">
                  Lê Phúc Hải
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Head of Sales Academy
                </div>
                <div className="mt-2 w-full max-w-[210px] border-t border-slate-300 pt-1.5 text-sm font-extrabold text-[#0F2942]">
                  Lê Phúc Hải
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Head of Sales Academy
                </div>
              </div>

              {/* Signature 2: Nguyễn Tuấn Đạt */}
              <div className="flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-bold tracking-wide text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  SIGNED
                </div>
                <div className="mt-1.5 font-mono text-[10px] text-slate-400">
                  Digitally Signed • {issuedDate}
                </div>
                <div className="mt-2 w-full max-w-[210px] border-t border-slate-300 pt-1.5 text-sm font-extrabold text-[#0F2942]">
                  Nguyễn Tuấn Đạt
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Head of Sales Strategy
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      );
}
