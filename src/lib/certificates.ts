import { prisma } from "@/lib/prisma";

let tableEnsured = false;

const CREATE_CERT_TABLE_SQL =
  'CREATE TABLE IF NOT EXISTS "Certificate" ("id" TEXT NOT NULL PRIMARY KEY, "certCode" TEXT NOT NULL UNIQUE, "learnerName" TEXT NOT NULL, "team" TEXT NOT NULL, "courseTitle" TEXT NOT NULL, "issuedDate" TEXT NOT NULL, "score" INTEGER, "courseId" TEXT, "userId" TEXT, "issuedBy" TEXT NOT NULL DEFAULT \'SE - CJ Foods VN\', "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)';

export async function ensureCertificateTable() {
  if (tableEnsured) return;
  try {
    const mod = await import("cloudflare:workers");
    const db = (mod.env as { DB?: { prepare: (q: string) => { run: () => Promise<unknown> } } })?.DB;
    if (db) {
      await db.prepare(CREATE_CERT_TABLE_SQL).run();
      tableEnsured = true;
      return;
    }
  } catch {
    // Fallback to Prisma raw execution in local Node environment
  }
  await prisma.$executeRawUnsafe(CREATE_CERT_TABLE_SQL);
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
