import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureCertificateTable } from "@/lib/certificates";
import { CertificateTemplate } from "@/components/CertificateTemplate";
import { CertificatePrintButton } from "@/components/CertificatePrintButton";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicCertificateVerifyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decodedCode = decodeURIComponent(code).trim();

  await ensureCertificateTable();

  // 1. Primary lookup: Certificate table in D1 (covers both Admin-issued and Learner-earned certs)
  const savedCert = await prisma.certificate.findUnique({
    where: { certCode: decodedCode },
  });

  if (savedCert) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Chứng chỉ hợp lệ • Đã xác thực từ dữ liệu CJ Foods Academy
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Trang chủ LMS
            </Link>
            <CertificatePrintButton />
          </div>
        </div>

        <CertificateTemplate
          learnerName={savedCert.learnerName}
          team={savedCert.team}
          courseTitle={savedCert.courseTitle}
          issuedDate={savedCert.issuedDate}
          certCode={savedCert.certCode}
          score={savedCert.score ?? undefined}
          haiSignedDate={savedCert.haiApprovedAt}
          datSignedDate={savedCert.datApprovedAt}
        />
      </div>
    );
  }

  // 2. Fallback lookup: QuizAttempt by trailing suffix
  const parts = decodedCode.split("-");
  const suffix = (parts[parts.length - 1] || "").toLowerCase();

  if (suffix.length >= 6 && decodedCode !== "CJA-TEMPLATE-PREVIEW" && decodedCode !== "CJA-AUTO-SAMPLE") {
    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: { endsWith: suffix },
        passed: true,
      },
      orderBy: { completedAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            jobRole: true,
            department: true,
          },
        },
        quiz: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });

    if (attempt) {
      const teamLabel = `${attempt.user.jobRole} • ${attempt.user.department}`;
      const issuedDate = new Date(attempt.completedAt).toLocaleDateString("vi-VN");

      return (
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Chứng chỉ hợp lệ • Đã xác thực trên hệ thống CJ Foods Academy
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Trang chủ LMS
              </Link>
              <CertificatePrintButton />
            </div>
          </div>

          <CertificateTemplate
            learnerName={attempt.user.name}
            team={teamLabel}
            courseTitle={attempt.quiz.course.title}
            issuedDate={issuedDate}
            certCode={decodedCode}
            score={attempt.score}
          />
        </div>
      );
    }
  }

  // 3. Explicit preview-only code
  if (decodedCode === "CJA-TEMPLATE-PREVIEW" || decodedCode === "CJA-AUTO-SAMPLE") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-800">
            <ShieldCheck className="h-4 w-4 text-amber-600" />
            Bản xem trước mẫu (chưa bấm &ldquo;Cấp &amp; Lưu bằng vào DB&rdquo;)
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Trang chủ LMS
            </Link>
            <CertificatePrintButton />
          </div>
        </div>

        <CertificateTemplate
          learnerName="Nguyễn Văn An"
          team="SM • Kênh GT Miền Nam"
          courseTitle="AI - Transformation for Sales Effectiveness (Chuyển đổi số AI cho Kinh doanh Hiệu quả)"
          issuedDate={new Date().toLocaleDateString("vi-VN")}
          certCode={decodedCode}
          score={100}
        />
      </div>
    );
  }

  notFound();
}
