"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Search } from "lucide-react";

export function CopyVerifyLinkButton({ certCode }: { certCode: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/certificates/${encodeURIComponent(certCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#0056D2] hover:text-[#0056D2]"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-600" />
          <span className="text-emerald-700">Đã sao chép link xác minh!</span>
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" />
          <span>Sao chép liên kết xác minh</span>
        </>
      )}
    </button>
  );
}

export function CertificateLookupForm({ initialCode = "" }: { initialCode?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    router.push(`/certificates/${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md items-center gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Nhập mã chứng chỉ (VD: CJA-261211-XXXX)"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#0056D2]"
        />
      </div>
      <button
        type="submit"
        className="rounded-lg bg-[#0056D2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#00419E]"
      >
        Tra cứu
      </button>
    </form>
  );
}
