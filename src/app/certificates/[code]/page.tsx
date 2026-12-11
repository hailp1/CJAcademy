import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ensureCertificateTable } from "@/lib/certificates";
import { CertificateTemplate } from "@/components/CertificateTemplate";
import { CertificatePrintButton } from "@/components/CertificatePrintButton";
import {
  CertificateLookupForm,
  CopyVerifyLinkButton,
} from "@/components/CertificateVerifyActions";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicCertificateVerifyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decodedCode = decodeURIComponent(code).trim();

  await ensureCertificateTable();

  // Exact-match lookup in Certificate registry (D1)
  const savedCert = await prisma.certificate.findUnique({
    where: { certCode: decodedCode },
  });

  const isPreviewSample =
    !savedCert &&
    (decodedCode === "CJA-TEMPLATE-PREVIEW" || decodedCode === "CJA-AUTO-SAMPLE");

  // If neither a saved record nor sample preview -> render clean Verification Not Found portal
  if (!savedCert && !isPreviewSample) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-[#F5F7FA] px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-[#0F2942]">
            Không tìm thấy chứng chỉ hợp lệ
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Mã xác thực <span className="font-mono font-bold text-slate-900">{decodedCode}</span>{" "}
            không tồn tại trên hệ thống CJ Foods Sales Academy hoặc chưa được lưu vào cơ sở dữ liệu.
          </p>

          <div className="mt-6 flex justify-center">
            <CertificateLookupForm initialCode={decodedCode} />
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Quay lại trang chủ CJ Academy
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const certData = savedCert ?? {
    certCode: decodedCode,
    learnerName: "Nguyễn Văn An",
    team: "SM • Kênh GT Miền Nam",
    courseTitle:
      "AI - Transformation for Sales Effectiveness (Chuyển đổi số AI cho Kinh doanh Hiệu quả)",
    issuedDate: new Date().toLocaleDateString("vi-VN"),
    score: 100,
    courseId: null,
    haiApprovedAt: new Date().toLocaleDateString("vi-VN"),
    datApprovedAt: new Date().toLocaleDateString("vi-VN"),
  };

  // Optional course slug lookup for direct "Xem đề cương khóa học" link
  const linkedCourse = certData.courseId
    ? await prisma.course.findUnique({
        where: { id: certData.courseId },
        select: { slug: true },
      })
    : null;

  const initials = certData.learnerName
    .split(" ")
    .slice(-2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  const fullySigned = Boolean(certData.haiApprovedAt && certData.datApprovedAt);

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-14">
      {/* Top Official Verification Status Bar */}
      <div
        className={`border-b print:hidden ${
          isPreviewSample
            ? "border-amber-200 bg-amber-50/90"
            : fullySigned
            ? "border-emerald-200 bg-emerald-50/80"
            : "border-blue-200 bg-[#EBF3FF]"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                isPreviewSample
                  ? "bg-amber-100 text-amber-700"
                  : fullySigned
                  ? "bg-emerald-600 text-white"
                  : "bg-[#0056D2] text-white"
              }`}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#0F2942]">
                {isPreviewSample
                  ? "Bản xem trước mẫu chứng chỉ (Chưa lưu DB)"
                  : fullySigned
                  ? "Chứng chỉ Hợp lệ • Đã phê duyệt & Ký số đầy đủ"
                  : "Chứng chỉ Đã ghi nhận • Đang chờ hoàn tất ký duyệt"}
              </div>
              <div className="text-xs text-slate-600">
                Mã xác thực:{" "}
                <span className="font-mono font-bold text-[#0F2942]">
                  {certData.certCode}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-[#0056D2] hover:text-[#0056D2]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Trang chủ LMS
            </Link>
            <CertificatePrintButton />
          </div>
        </div>
      </div>

      {/* Main 2-Column Credly / Coursera Verification Layout */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Verification Metadata & Actions */}
          <aside className="space-y-5 lg:col-span-4 print:hidden">
            {/* Credential Holder Card */}
            <div className="rounded-2xl border border-[#DCE3EC] bg-white p-5 shadow-2xs">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Người sở hữu chứng chỉ
              </div>
              <div className="mt-3 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-sm font-extrabold text-white">
                  {initials || "CJ"}
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-base font-extrabold text-[#0F2942]">
                    {certData.learnerName}
                  </h1>
                  <p className="text-xs font-semibold text-[#0056D2]">{certData.team}</p>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#0056D2]" />
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400">
                      Chương trình đào tạo
                    </div>
                    <div className="font-bold text-slate-800">{certData.courseTitle}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400">
                      Đơn vị cấp chứng nhận
                    </div>
                    <div className="font-bold text-slate-800">
                      CJ Foods Sales Academy (CJ Foods Việt Nam)
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400">
                      Ngày cấp bằng
                    </div>
                    <div className="font-bold text-slate-800">{certData.issuedDate}</div>
                  </div>
                </div>

                {typeof certData.score === "number" && (
                  <div className="flex items-start gap-2.5">
                    <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">
                        Kết quả đánh giá
                      </div>
                      <div className="font-bold text-emerald-700">
                        {certData.score}% (Đạt chuẩn hoàn thành)
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Digital Approval Audit Trail Card */}
            <div className="rounded-2xl border border-[#DCE3EC] bg-white p-5 shadow-2xs">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Xác thực Chữ ký Điện tử
              </div>
              <div className="mt-3 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                  <div>
                    <div className="font-bold text-[#0F2942]">Lê Phúc Hải</div>
                    <div className="text-[11px] text-slate-500">Head of Sales Academy</div>
                  </div>
                  {certData.haiApprovedAt ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {certData.haiApprovedAt}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                      <Clock className="h-3.5 w-3.5" />
                      Chờ duyệt
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                  <div>
                    <div className="font-bold text-[#0F2942]">Nguyễn Tuấn Đạt</div>
                    <div className="text-[11px] text-slate-500">Head of Sales Strategy</div>
                  </div>
                  {certData.datApprovedAt ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {certData.datApprovedAt}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                      <Clock className="h-3.5 w-3.5" />
                      Chờ duyệt
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                <CopyVerifyLinkButton certCode={certData.certCode} />
                {linkedCourse && (
                  <Link
                    href={`/courses/${linkedCourse.slug}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#193B5C]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Xem nội dung khóa học
                  </Link>
                )}
              </div>
            </div>

            {/* Lookup another certificate */}
            <div className="rounded-2xl border border-[#DCE3EC] bg-white p-5 shadow-2xs">
              <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Tra cứu chứng chỉ khác
              </div>
              <CertificateLookupForm />
            </div>
          </aside>

          {/* Right Column: Official A4/A5 Landscape Certificate */}
          <div className="lg:col-span-8">
            <CertificateTemplate
              learnerName={certData.learnerName}
              team={certData.team}
              courseTitle={certData.courseTitle}
              issuedDate={certData.issuedDate}
              certCode={certData.certCode}
              score={certData.score ?? undefined}
              haiSignedDate={certData.haiApprovedAt}
              datSignedDate={certData.datApprovedAt}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
