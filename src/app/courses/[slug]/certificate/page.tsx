import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CertificatePrintButton } from "@/components/CertificatePrintButton";
import { ArrowLeft, Award, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { slug } = await params;
  const course = await prisma.course.findUnique({
    where: { slug },
    include: { quizzes: true },
  });
  if (!course) notFound();

  const passedAttempt = await prisma.quizAttempt.findFirst({
    where: {
      userId: user.id,
      quizId: { in: course.quizzes.map((q) => q.id) },
      passed: true,
    },
    orderBy: { score: "desc" },
  });

  if (!passedAttempt) {
    redirect(`/courses/${slug}/learn`);
  }

  const certCode = `CJA-${course.slug.slice(0, 6).toUpperCase()}-${passedAttempt.id.slice(-6).toUpperCase()}`;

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

      {/* Printable Official CJ Foods Academy Certificate */}
      <div className="relative overflow-hidden rounded-2xl border-8 border-[#0F2942] bg-white p-8 shadow-xl sm:p-14 print:border-4 print:shadow-none">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#0056D2]/5" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-amber-500/10" />

        <div className="flex items-center justify-between border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <img src="/cj-logo.svg" alt="CJ Foods" className="h-12 w-auto" />
            <div>
              <div className="text-xl font-extrabold text-[#0F2942]">
                Foods <span className="text-[#0056D2]">Academy</span>
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                CJ Foods Việt Nam
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
              <Award className="h-4 w-4" /> CHỨNG NHẬN HOÀN THÀNH
            </div>
          </div>
        </div>

        <div className="py-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
            Certificate of Completion
          </p>
          <p className="mt-4 text-sm text-slate-600">Chứng nhận học viên</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#0F2942] sm:text-4xl">
            {user.name}
          </h1>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Bộ phận: {user.department} • {user.email}
          </p>

          <p className="mt-6 text-sm text-slate-600">Đã hoàn thành xuất sắc chương trình đào tạo nội bộ</p>
          <h2 className="mt-2 text-xl font-bold text-[#0056D2] sm:text-2xl">
            {course.title}
          </h2>

          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
            Kết quả kiểm tra: {passedAttempt.score}% (ĐẠT CHUẨN)
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <div>
            Ngày cấp:{" "}
            <strong className="text-slate-800">
              {new Date(passedAttempt.completedAt).toLocaleDateString("vi-VN")}
            </strong>
            <div className="mt-0.5 font-mono text-[11px] text-slate-400">
              Mã xác thực: {certCode}
            </div>
          </div>
          <div className="text-center sm:text-right">
            <div className="font-bold text-[#0F2942]">SE - CJ Foods VN</div>
            <div className="text-[11px] text-slate-500">Sales Excellence &amp; Capability Team</div>
          </div>
        </div>
      </div>
    </div>
  );
}
