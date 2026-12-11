import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Đang tải cổng quản trị...</div>}>
      <AdminShell user={user}>{children}</AdminShell>
    </Suspense>
  );
}
