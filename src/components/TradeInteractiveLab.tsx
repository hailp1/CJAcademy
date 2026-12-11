"use client";

import { useState } from "react";
import { Calculator, CheckCircle2, HelpCircle, Lightbulb, Sparkles, XCircle } from "lucide-react";

interface TradeInteractiveLabProps {
  courseSlug: string;
  lessonTitle: string;
}

function detectSessionNumber(title: string): number {
  const m = title.match(/(?:Buổi|Chương)\s*(\d+)/i) || title.match(/^(\d+)\./);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 8) return n;
  }
  return 1;
}

const SESSION_QUICK_CHECKS: Record<
  number,
  { question: string; options: string[]; correct: number; explanation: string }
> = {
  1: {
    question: "Nếu Sell-in vào NPP liên tục cao hơn Sell-out thực tế trong 2 tháng, rủi ro lớn nhất trên DMS là gì?",
    options: [
      "Tồn kho NPP phình to (tồn kho ảo), tăng nguy cơ cận date & giảm dòng tiền NPP",
      "NPP sẽ tự động mở rộng độ phủ nhanh hơn",
      "Không ảnh hưởng vì nhà máy đã ghi nhận doanh thu Sell-in",
    ],
    correct: 0,
    explanation: "Sell-in cao hơn Sell-out kéo dài làm ứ đọng hàng tại kho NPP, dễ dẫn đến hết hạn (đặc biệt hàng mát/đông lạnh CJ Foods) và NPP ngừng nhập đơn mới.",
  },
  2: {
    question: "Ngành hàng có Sức hấp dẫn cao (≥ 3.7) và Năng lực cạnh tranh CJ mạnh (≥ 3.7) nằm ở ô nào trên Ma trận GE 3×2?",
    options: [
      "Invest to Grow (Ưu tiên đầu tư mở rộng)",
      "Harvest / Divest (Thu hẹp đầu tư)",
      "Defend selectively",
    ],
    correct: 0,
    explanation: "Ô góc trên bên phải của Ma trận GE 3×2 là nhóm 'Invest to Grow' — tập trung ngân sách POSM, tủ đông và đội ngũ Sales.",
  },
  3: {
    question: "Tiêu chí quan trọng nhất để đưa một SKU vào danh mục Must-Stock-List (MSL) là gì?",
    options: [
      "Velocity (tốc độ bán/điểm bán) cao và đóng góp doanh số ổn định theo đúng Shopper Mission kênh",
      "SKU mới ra mắt nhưng chưa có dữ liệu bán ra",
      "SKU có giá bán cao nhất công ty",
    ],
    correct: 0,
    explanation: "MSL phải là những SKU có sức quay vòng cao (Winner) giúp điểm bán bán nhanh, tránh đọng vốn và tạo nền tảng độ phủ vững chắc.",
  },
  4: {
    question: "Tại một cửa hàng GT, nhân viên phát hiện tủ đông CJ hết sạch 2 SKU chủ lực trong MSL. Chỉ số nào đang bị vi phạm?",
    options: ["OOS (Out of Stock) — mất điểm OSA", "Pricing Compliance", "Frequency"],
    correct: 0,
    explanation: "Hết hàng trên kệ/tủ đông dù điểm bán có phân phối gọi là OOS (Out of Stock), trực tiếp làm mất cơ hội mua hàng của shopper.",
  },
  5: {
    question: "Khu vực có 10,000 điểm bán Universe và 6,200 Active Outlet (AO) trong tháng. Coverage % là bao nhiêu?",
    options: ["62%", "38%", "6.2%"],
    correct: 0,
    explanation: "Coverage % = (Active Outlet / Tổng điểm bán Universe) × 100 = (6,200 / 10,000) × 100 = 62%.",
  },
  6: {
    question: "Base Sales = 500 triệu, Promo Sales = 700 triệu, Chi phí Trade = 80 triệu, Biên lợi nhuận gộp = 30%. ROI khuyến mãi là bao nhiêu?",
    options: [
      "-25% (Chưa hòa vốn lợi nhuận gộp tăng thêm)",
      "+40% (Rất hiệu quả)",
      "+150%",
    ],
    correct: 0,
    explanation: "Incremental Sales = 200tr → Lợi nhuận tăng thêm = 200tr × 30% = 60tr < Chi phí 80tr → ROI = (60 - 80)/80 = -25%.",
  },
  7: {
    question: "Theo Logic Tree doanh thu (Sell-out = AO × Frequency × VPO), nếu AO tăng 10% và Frequency & VPO giữ nguyên, Sell-out sẽ thay đổi thế nào?",
    options: ["Tăng 10%", "Không đổi", "Tăng 30%"],
    correct: 0,
    explanation: "Vì các driver nhân với nhau trong Logic Tree, tăng 10% Active Outlet khi các biến khác giữ nguyên sẽ kéo tổng Sell-out tăng đúng 10%.",
  },
  8: {
    question: "Trong Data Storytelling cho Management Review, cấu trúc trình bày chuẩn nhất là gì?",
    options: [
      "Context (Bối cảnh) → Complication (Vấn đề) → Insight → Action Plan",
      "Liệt kê toàn bộ bảng Excel thô từ trang 1 đến trang 20",
      "Chỉ nêu doanh số tổng mà không chỉ ra nguyên nhân",
    ],
    correct: 0,
    explanation: "Khung Storyline chuẩn giúp Ban Giám đốc nắm ngay vấn đề cốt lõi, nguyên nhân gốc và quyết định hành động trong vài phút.",
  },
};

export function TradeInteractiveLab({ courseSlug, lessonTitle }: TradeInteractiveLabProps) {
  const isTradeCourse = courseSlug.includes("trade-marketing");
  const session = detectSessionNumber(lessonTitle);

  // Simulator States
  const [openStock, setOpenStock] = useState(400);
  const [sellIn, setSellIn] = useState(1200);
  const [sellOut, setSellOut] = useState(950);

  const [mktAttr, setMktAttr] = useState(4.4);
  const [compStr, setCompStr] = useState(4.2);

  const [osaOk, setOsaOk] = useState(true);
  const [planoOk, setPlanoOk] = useState(true);
  const [posmOk, setPosmOk] = useState(false);
  const [priceOk, setPriceOk] = useState(true);

  const [universe, setUniverse] = useState(10000);
  const [ao, setAo] = useState(6200);
  const [vol, setVol] = useState(21700);

  const [baseSales, setBaseSales] = useState(500);
  const [promoSales, setPromoSales] = useState(750);
  const [promoCost, setPromoCost] = useState(60);
  const [gmPct, setGmPct] = useState(32);

  const [ltAo, setLtAo] = useState(18000);
  const [ltFreq, setLtFreq] = useState(1.8);
  const [ltVpo, setLtVpo] = useState(1.3);

  const [stContext, setStContext] = useState("Doanh số Sell-out GT tháng 11 đạt 92% KPI (hụt 2.4 tỷ).");
  const [stInsight, setStInsight] = useState("70% mức hụt đến từ 18% điểm bán khu vực Miền Bắc bị OOS 2 SKU Mandu chủ lực.");
  const [stAction, setStAction] = useState("ASM & SS rà soát đơn bù DMS trước ngày 15 và gắn cảnh báo MSL tự động.");

  // Quick Check state
  const [selectedAns, setSelectedAns] = useState<number | null>(null);

  if (!isTradeCourse) return null;

  const qc = SESSION_QUICK_CHECKS[session] || SESSION_QUICK_CHECKS[1];

  // Computed metrics
  const closingStock = Math.max(0, openStock + sellIn - sellOut);
  const dailySellOut = Math.max(1, sellOut / 30);
  const stockDays = Math.round(closingStock / dailySellOut);

  const covPct = universe > 0 ? ((ao / universe) * 100).toFixed(1) : "0";
  const vpoVal = ao > 0 ? (vol / ao).toFixed(2) : "0";

  const incSales = promoSales - baseSales;
  const upliftPct = baseSales > 0 ? ((incSales / baseSales) * 100).toFixed(1) : "0";
  const incProfit = incSales * (gmPct / 100);
  const roiPct = promoCost > 0 ? (((incProfit - promoCost) / promoCost) * 100).toFixed(1) : "0";

  const execScore = (osaOk ? 35 : 0) + (planoOk ? 25 : 0) + (posmOk ? 20 : 0) + (priceOk ? 20 : 0);
  const ltTotalRev = ((ltAo * ltFreq * ltVpo) / 1000).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Interactive Lab Box */}
      <div className="rounded-xl border border-[#0056D2]/25 bg-[#F4F8FF] p-5">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-blue-200/70 pb-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#0056D2]" />
            <div>
              <h3 className="text-sm font-extrabold text-[#0F2942]">
                Phòng Thực hành Tương tác — Buổi {session}
              </h3>
              <p className="text-xs text-slate-600">
                Thay đổi các thông số thực tế để xem phân tích &amp; khuyến nghị hành động ngay lập tức
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#0056D2] px-2.5 py-0.5 text-[10px] font-bold text-white">
            Interactive Lab
          </span>
        </div>

        {/* Session 1: Sell-in / Sell-out & Inventory */}
        {session === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-lg bg-white p-4 border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700">
                Tồn đầu tháng (Thùng): <strong>{openStock}</strong>
                <input type="range" min={0} max={1500} step={50} value={openStock} onChange={(e) => setOpenStock(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Sell-in vào NPP (Thùng): <strong>{sellIn}</strong>
                <input type="range" min={100} max={2500} step={50} value={sellIn} onChange={(e) => setSellIn(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Sell-out ra điểm bán (Thùng): <strong>{sellOut}</strong>
                <input type="range" min={100} max={2500} step={50} value={sellOut} onChange={(e) => setSellOut(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
            </div>
            <div className="flex flex-col justify-between rounded-lg bg-white p-4 border border-slate-200">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Tồn cuối tháng</div>
                  <div className="text-xl font-extrabold text-[#0F2942]">{closingStock} thùng</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Số ngày tồn kho</div>
                  <div className={`text-xl font-extrabold ${stockDays > 25 ? "text-rose-600" : stockDays < 7 ? "text-amber-600" : "text-emerald-600"}`}>
                    {stockDays} ngày
                  </div>
                </div>
              </div>
              <div className={`mt-3 rounded-lg p-3 text-xs font-semibold ${stockDays > 25 ? "bg-rose-50 text-rose-800" : stockDays < 7 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                {stockDays > 25
                  ? "⚠️ Cảnh báo Tồn kho cao (>25 ngày): Cần kích hoạt chương trình đẩy Sell-out ngay, hạn chế ép Sell-in!"
                  : stockDays < 7
                  ? "⚠️ Nguy cơ đứt hàng (<7 ngày): Cần lên đơn Sell-in bổ sung cho NPP."
                  : "✓ Tồn kho khỏe mạnh (7–25 ngày): Dòng chảy Sell-in / Sell-out cân bằng."}
              </div>
            </div>
          </div>
        )}

        {/* Session 2: GE 3x2 Matrix */}
        {session === 2 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-lg bg-white p-4 border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700">
                Sức hấp dẫn Ngành hàng (1–5): <strong>{mktAttr}</strong>
                <input type="range" min={1} max={5} step={0.2} value={mktAttr} onChange={(e) => setMktAttr(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Năng lực cạnh tranh CJ Foods (1–5): <strong>{compStr}</strong>
                <input type="range" min={1} max={5} step={0.2} value={compStr} onChange={(e) => setCompStr(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
            </div>
            <div className="flex flex-col justify-center rounded-lg bg-white p-4 border border-slate-200">
              <div className="text-xs font-semibold text-slate-500">Chiến lược Ma trận GE 3×2</div>
              <div className="mt-1 text-lg font-extrabold text-[#0056D2]">
                {mktAttr >= 3.6 && compStr >= 3.6
                  ? "Invest to Grow (Đầu tư tăng trưởng)"
                  : mktAttr >= 2.5 && compStr >= 2.5
                  ? "Selective / Maintain (Chọn lọc kênh trọng tâm)"
                  : "Defend / Optimize Cost (Tối ưu chi phí)"}
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {mktAttr >= 3.6 && compStr >= 3.6
                  ? "Ưu tiên ngân sách tủ đông, MSL bắt buộc và mở rộng độ phủ GT + MT."
                  : "Tập trung vào các cửa hàng có VPO cao, kiểm soát chặt chi phí Trade Promo."}
              </p>
            </div>
          </div>
        )}

        {/* Session 3: Assortment & MSL */}
        {session === 3 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-bold text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">SKU mẫu CJ Foods</th>
                  <th className="px-3 py-2.5">ND %</th>
                  <th className="px-3 py-2.5">Velocity</th>
                  <th className="px-3 py-2.5">Phân loại tự động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { name: "SKU Chủ lực A (Đông lạnh)", nd: 78, vel: 6.4, tag: "Winner • Bắt buộc MSL", cls: "bg-emerald-50 text-emerald-700" },
                  { name: "SKU Chủ lực B (Mát)", nd: 84, vel: 5.8, tag: "Winner • Bắt buộc MSL", cls: "bg-emerald-50 text-emerald-700" },
                  { name: "SKU Tiềm năng C (GT)", nd: 42, vel: 3.9, tag: "Growth • Đẩy độ phủ", cls: "bg-blue-50 text-[#0056D2]" },
                  { name: "SKU Chậm D", nd: 18, vel: 0.8, tag: "Loser • Cân nhắc thay thế", cls: "bg-rose-50 text-rose-700" },
                ].map((r) => (
                  <tr key={r.name}>
                    <td className="px-3 py-2.5 font-semibold text-slate-800">{r.name}</td>
                    <td className="px-3 py-2.5">{r.nd}%</td>
                    <td className="px-3 py-2.5">{r.vel} thùng/điểm</td>
                    <td className="px-3 py-2.5">
                      <span className={`rounded-full px-2.5 py-0.5 font-bold ${r.cls}`}>{r.tag}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Session 4: Commercial Execution Audit */}
        {session === 4 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg bg-white p-4 border border-slate-200 text-xs font-semibold">
              <label className="flex items-center justify-between cursor-pointer">
                <span>1. OSA — Đủ 100% SKU MSL trên kệ (35%)</span>
                <input type="checkbox" checked={osaOk} onChange={(e) => setOsaOk(e.target.checked)} className="h-4 w-4 accent-[#0056D2]" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>2. Planogram — Đúng vị trí &amp; nhiệt độ (25%)</span>
                <input type="checkbox" checked={planoOk} onChange={(e) => setPlanoOk(e.target.checked)} className="h-4 w-4 accent-[#0056D2]" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>3. POSM &amp; Bảng giá hiển thị rõ (20%)</span>
                <input type="checkbox" checked={posmOk} onChange={(e) => setPosmOk(e.target.checked)} className="h-4 w-4 accent-[#0056D2]" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>4. Pricing Compliance — Đúng giá niêm yết (20%)</span>
                <input type="checkbox" checked={priceOk} onChange={(e) => setPriceOk(e.target.checked)} className="h-4 w-4 accent-[#0056D2]" />
              </label>
            </div>
            <div className="flex flex-col justify-center rounded-lg bg-white p-4 border border-slate-200">
              <div className="text-xs text-slate-500">Điểm Compliance Điểm bán</div>
              <div className={`mt-1 text-3xl font-extrabold ${execScore >= 80 ? "text-emerald-600" : "text-amber-600"}`}>
                {execScore}%
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {execScore >= 80
                  ? "✓ Điểm bán đạt chuẩn thực thi SE. Tiếp tục duy trì khi viếng thăm tuyến MCP."
                  : "⚠️ Chưa đạt chuẩn 80%: Cần áp dụng Coach ABCD cùng NVBH xử lý ngay hạng mục thiếu."}
              </p>
            </div>
          </div>
        )}

        {/* Session 5: Distribution KPI Calculator */}
        {session === 5 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-lg bg-white p-4 border border-slate-200 text-xs font-semibold">
              <label className="block">
                Tổng điểm bán Universe:
                <input type="number" value={universe} onChange={(e) => setUniverse(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 px-2.5 py-1.5" />
              </label>
              <label className="block">
                Active Outlet (AO) trong tháng:
                <input type="number" value={ao} onChange={(e) => setAo(Math.max(0, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 px-2.5 py-1.5" />
              </label>
              <label className="block">
                Tổng sản lượng (Thùng):
                <input type="number" value={vol} onChange={(e) => setVol(Math.max(0, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 px-2.5 py-1.5" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-white p-4 border border-slate-200 content-center">
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">Coverage %</div>
                <div className="text-2xl font-extrabold text-[#0056D2]">{covPct}%</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">VPO (Thùng/AO)</div>
                <div className="text-2xl font-extrabold text-[#0F2942]">{vpoVal}</div>
              </div>
              <div className="col-span-2 rounded-lg bg-blue-50 p-2.5 text-xs text-[#0F2942]">
                Khoảng trống tới mục tiêu 70% Coverage: <strong>{Math.max(0, Math.round(universe * 0.7 - ao))}</strong> điểm bán cần kích hoạt thêm.
              </div>
            </div>
          </div>
        )}

        {/* Session 6: Trade Promo ROI Calculator */}
        {session === 6 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid grid-cols-2 gap-2.5 rounded-lg bg-white p-4 border border-slate-200 text-xs font-semibold">
              <label className="block">
                Base Sales (Triệu):
                <input type="number" value={baseSales} onChange={(e) => setBaseSales(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 px-2 py-1.5" />
              </label>
              <label className="block">
                Promo Sales (Triệu):
                <input type="number" value={promoSales} onChange={(e) => setPromoSales(Math.max(0, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 px-2 py-1.5" />
              </label>
              <label className="block">
                Chi phí Trade (Triệu):
                <input type="number" value={promoCost} onChange={(e) => setPromoCost(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 px-2 py-1.5" />
              </label>
              <label className="block">
                Biên lợi nhuận (%):
                <input type="number" value={gmPct} onChange={(e) => setGmPct(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 px-2 py-1.5" />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-white p-4 border border-slate-200 content-center">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <div className="text-[10px] text-slate-500">Incremental</div>
                <div className="text-base font-extrabold text-[#0F2942]">{incSales} tr</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <div className="text-[10px] text-slate-500">Uplift %</div>
                <div className="text-base font-extrabold text-[#0056D2]">+{upliftPct}%</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <div className="text-[10px] text-slate-500">ROI %</div>
                <div className={`text-base font-extrabold ${Number(roiPct) >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {roiPct}%
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Session 7: Revenue Logic Tree */}
        {session === 7 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2.5 rounded-lg bg-white p-4 border border-slate-200 text-xs font-semibold">
              <label className="block">
                Active Outlets (Điểm): <strong>{ltAo.toLocaleString("vi-VN")}</strong>
                <input type="range" min={5000} max={35000} step={500} value={ltAo} onChange={(e) => setLtAo(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
              <label className="block">
                Tần suất mua (Lần/tháng): <strong>{ltFreq}</strong>
                <input type="range" min={1} max={4} step={0.1} value={ltFreq} onChange={(e) => setLtFreq(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
              <label className="block">
                Giá trị đơn bình quân (Triệu): <strong>{ltVpo}</strong>
                <input type="range" min={0.5} max={3} step={0.1} value={ltVpo} onChange={(e) => setLtVpo(Number(e.target.value))} className="mt-1 w-full accent-[#0056D2]" />
              </label>
            </div>
            <div className="flex flex-col justify-center rounded-lg bg-white p-4 border border-slate-200">
              <div className="text-xs text-slate-500">Doanh số Sell-out Dự kiến (Logic Tree)</div>
              <div className="mt-1 text-3xl font-extrabold text-[#0056D2]">{ltTotalRev} Tỷ VNĐ</div>
              <p className="mt-2 text-xs text-slate-600">
                Công thức: AO ({ltAo.toLocaleString("vi-VN")}) × Tần suất ({ltFreq}) × VPO ({ltVpo}tr).
              </p>
            </div>
          </div>
        )}

        {/* Session 8: Data Storytelling Builder */}
        {session === 8 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2.5 rounded-lg bg-white p-4 border border-slate-200 text-xs font-semibold">
              <label className="block">
                1. Bối cảnh (Context):
                <input type="text" value={stContext} onChange={(e) => setStContext(e.target.value)} className="mt-1 w-full rounded border border-slate-200 px-2.5 py-1.5 font-normal" />
              </label>
              <label className="block">
                2. Insight cốt lõi:
                <input type="text" value={stInsight} onChange={(e) => setStInsight(e.target.value)} className="mt-1 w-full rounded border border-slate-200 px-2.5 py-1.5 font-normal" />
              </label>
              <label className="block">
                3. Hành động đề xuất (Action):
                <input type="text" value={stAction} onChange={(e) => setStAction(e.target.value)} className="mt-1 w-full rounded border border-slate-200 px-2.5 py-1.5 font-normal" />
              </label>
            </div>
            <div className="rounded-lg border-l-4 border-l-[#0056D2] bg-white p-4 border border-slate-200">
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#0056D2]">
                <Sparkles className="h-3 w-3" /> Preview Action-Title Slide
              </div>
              <h4 className="mt-1.5 text-sm font-extrabold text-[#0F2942]">{stInsight}</h4>
              <p className="mt-2 text-xs text-slate-600">• Bối cảnh: {stContext}</p>
              <p className="mt-1 text-xs font-semibold text-emerald-700">→ Hành động: {stAction}</p>
            </div>
          </div>
        )}
      </div>

      {/* Session Quick Knowledge Check */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[#0056D2]" />
          <h4 className="text-sm font-bold text-[#0F2942]">
            Kiểm tra nhanh kiến thức Buổi {session}
          </h4>
        </div>
        <p className="text-sm font-semibold text-slate-800">{qc.question}</p>

        <div className="mt-3 space-y-2">
          {qc.options.map((opt, idx) => {
            const isPicked = selectedAns === idx;
            const isRight = idx === qc.correct;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedAns(idx)}
                className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                  selectedAns === null
                    ? "border-slate-200 bg-slate-50 hover:border-[#0056D2] hover:bg-blue-50/40"
                    : isRight
                    ? "border-emerald-300 bg-emerald-50 font-bold text-emerald-800"
                    : isPicked
                    ? "border-rose-300 bg-rose-50 text-rose-800"
                    : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                <span>{opt}</span>
                {selectedAns !== null && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                {selectedAns !== null && isPicked && !isRight && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
              </button>
            );
          })}
        </div>

        {selectedAns !== null && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs text-[#0F2942]">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#0056D2]" />
            <span>{qc.explanation}</span>
          </div>
        )}
      </div>
    </div>
  );
}
