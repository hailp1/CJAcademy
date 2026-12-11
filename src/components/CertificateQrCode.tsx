"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface CertificateQrCodeProps {
  certCode: string;
}

export function CertificateQrCode({ certCode }: CertificateQrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  const verifyUrl = `https://lms.bestcj.com/certificates/${encodeURIComponent(certCode)}`;

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(verifyUrl, {
      width: 144,
      margin: 1,
      color: {
        dark: "#0F2942",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [verifyUrl]);

  return (
    <a
      href={`/certificates/${encodeURIComponent(certCode)}`}
      target="_blank"
      rel="noopener noreferrer"
      title={`Quét QR để xác thực: ${verifyUrl}`}
      className="group flex flex-col items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-1 shadow-2xs transition hover:border-[#0056D2]"
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={`QR xác thực chứng chỉ ${certCode}`}
          className="h-11 w-11 sm:h-12 sm:w-12"
        />
      ) : (
        <div className="h-11 w-11 animate-pulse rounded bg-slate-100 sm:h-12 sm:w-12" />
      )}
      <span className="text-[8px] font-semibold leading-none tracking-tight text-slate-400 group-hover:text-[#0056D2]">
        Xác thực QR
      </span>
    </a>
  );
}
