"use client";

import { Printer } from "lucide-react";

export function CertificatePrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-lg bg-[#0056D2] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#00419E] print:hidden"
    >
      <Printer className="h-4 w-4" /> In / Lưu PDF Chứng chỉ
    </button>
  );
}
