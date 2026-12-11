import { prisma } from "@/lib/prisma";

let tableEnsured = false;

export async function ensureCertificateTable() {
  if (tableEnsured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Certificate" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "certCode" TEXT NOT NULL UNIQUE,
      "learnerName" TEXT NOT NULL,
      "team" TEXT NOT NULL,
      "courseTitle" TEXT NOT NULL,
      "issuedDate" TEXT NOT NULL,
      "score" INTEGER,
      "courseId" TEXT,
      "userId" TEXT,
      "issuedBy" TEXT NOT NULL DEFAULT 'SE - CJ Foods VN',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  tableEnsured = true;
}

export function generateCertCode(prefix = "CJA"): string {
  const now = new Date();
  const yymmdd =
    String(now.getFullYear()).slice(-2) +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${yymmdd}-${rand}`;
}
