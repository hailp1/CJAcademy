import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ensureCertificateTable } from "@/lib/certificates";
import { CertificatePrintButton } from "@/components/CertificatePrintButton";
import { CertificateTemplate } from "@/components/CertificateTemplate";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CertificatePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ userId?: string }>;
}) {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  const { slug } = await params;
  const { userId: requestedUserId } = await searchParams;

  const targetUser =
    currentUser.role === "ADMIN" && requestedUserId
      ? await prisma.user.findUnique({ where: { id: requestedUserId } })
      : currentUser;

  if (!targetUser) notFound();

  const course = await prisma.course.findUnique({
    where: { slug },
    include: { quizzes: true },
  });
  if (!course) notFound();

  const passedAttempt = await prisma.quizAttempt.findFirst({
    where: {
      userId: targetUser.id,
      quizId: { in: course.quizzes.map((q) => q.id) },
      passed: true,
    },
    orderBy: { score: "desc" },
  });

  if (!passedAttempt) {
    redirect(`/courses/${slug}/learn`);
  }

  const certCode = `CJA-${course.slug.slice(0, 6).toUpperCase()}-${passedAttempt.id.slice(-6).toUpperCase()}`;
  const teamLabel = `${targetUser.jobRole} • ${targetUser.department}`;
  const issuedDate = new Date(passedAttempt.completedAt).toLocaleDateString("vi-VN");

  // Persist issued certificate in DB so QR code verification always resolves accurately
  await ensureCertificateTable();
  const savedCert = await prisma.certificate.upsert({
    where: { certCode },
    update: {
      learnerName: targetUser.name,
      team: teamLabel,
      courseTitle: course.title,
      issuedDate,
      score: passedAttempt.score,
    },
    create: {
      certCode,
      learnerName: targetUser.name,
      team: teamLabel,
      courseTitle: course.title,
      issuedDate,
      score: passedAttempt.score,
      courseId: course.id,
      userId: targetUser.id,
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href={`/courses/${slug}/learn`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0056D2] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Quay lại khoá học
        </Link>
        <CertificatePrintButton />
      </div>

      <CertificateTemplate
        learnerName={targetUser.name}
        team={teamLabel}
        courseTitle={course.title}
        issuedDate={issuedDate}
        certCode={certCode}
        score={passedAttempt.score}
        haiSignedDate={savedCert.haiApprovedAt}
        datSignedDate={savedCert.datApprovedAt}
      />
    </div>
  );
}
