"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Layers,
  Target,
  TrendingUp,
} from "lucide-react";

export interface SlideData {
  tag: string;
  frameworkRef?: string;
  title: string;
  subtitle: string;
  bullets?: string[];
  formulaBox?: { label: string; formula: string; benchmark: string };
  table?: { headers: string[]; rows: string[][] };
  callout?: { type: "tip" | "warning"; title: string; text: string };
}

export interface SessionDeck {
  sessionNumber: number;
  sessionTitle: string;
  durationLabel: string;
  slides: SlideData[];
}

function detectSessionNumber(title: string): number {
  const m = title.match(/(?:Buổi|Chương)\s*(\d+)/i) || title.match(/^(\d+)\./);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 8) return n;
  }
  return 1;
}

const TRADE_SLIDE_DECKS: Record<number, SessionDeck> = {
  1: {
    sessionNumber: 1,
    sessionTitle: "Trade Value Chain & Commercial Data Architecture",
    durationLabel: "3 giờ • Chuẩn McKinsey RGM & Ehrenberg-Bass",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học FMCG",
        frameworkRef: "Ehrenberg-Bass Institute • Forrester Bullwhip Effect",
        title: "Physical Availability & Hiệu ứng Roi da (Bullwhip Effect)",
        subtitle:
          "Theo Byron Sharp (How Brands Grow), tăng trưởng bền vững của thương hiệu FMCG đến từ độ thâm nhập thị trường (Penetration) thông qua Mental & Physical Availability — không phải chỉ ép tồn kho ngắn hạn.",
        bullets: [
          "Physical Availability gồm 3 trụ: Presence (có mặt đúng điểm bán), Prominence (dễ nhận diện trong 3–7 giây) và Relevance (đúng quy cách/sứ mệnh mua).",
          "Bullwhip Effect (Forrester): Sai lệch nhỏ ở nhu cầu Shopper (Sell-out) bị khuếch đại thành biến động tồn kho cực lớn ở NPP và Nhà máy khi Sales chỉ chạy theo chỉ tiêu Sell-in.",
          "Dòng chảy dữ liệu đa tầng CJ Foods: Ex-factory ERP (Sell-in) → DMS/eSales (Distributor Stock & GT Sell-out) → Retailer ePOS (MT) → RTM / SNS Analytics.",
        ],
        callout: {
          type: "tip",
          title: "Insight quản trị P&L",
          text: "Sell-in tạo doanh thu kế toán tạm thời, nhưng Sell-out mới phản ánh sức khỏe thực sự của thương hiệu và khả năng quay vòng vốn lưu động (Working Capital) của NPP.",
        },
      },
      {
        tag: "Slide 2/5 • Mô hình Định lượng",
        frameworkRef: "McKinsey 4-Tier Analytics • Freshness & Working Capital",
        title: "Kiểm soát Pipeline Inventory & Ngưỡng Freshness ngành hàng lạnh",
        subtitle:
          "Với danh mục hàng mát/đông lạnh (Bibigo Mandu, Kimchi, Cầu Tre), tồn kho vượt chuẩn không chỉ chôn vốn mà còn phá hủy chất lượng sản phẩm tại điểm bán.",
        formulaBox: {
          label: "Stock Days & Pipeline Distortion Index",
          formula: "Stock Days = (Ending Stock / Avg Daily Sell-out)  |  Distortion = (Sell-in − Sell-out) / Sell-out",
          benchmark: "Chuẩn ngành lạnh/mát: 14–21 ngày (Remaining Shelf-life ≥ 65%) • Hàng khô: 20–28 ngày • Distortion > +15% liên tiếp 2 tháng = Cảnh báo tồn ảo",
        },
        bullets: [
          "Descriptive & Diagnostic: Kết hợp ERP + DMS để tách doanh số tăng do nhu cầu thật vs tăng do đẩy hàng cuối tháng (Month-end Loading).",
          "Predictive & Prescriptive: Dự báo xác suất OOS (Out-of-Stock) theo tốc độ quay vòng tuần (ROS) để tự động đề xuất điều chuyển hàng giữa các NPP.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Phân tích Đa chiều",
        frameworkRef: "CJ Foods VN • Chẩn đoán DMS Quý 3",
        title: "Phát hiện Bullwhip Effect & Tồn kho ẩn qua ma trận vùng",
        subtitle: "So sánh Sell-in, Sell-out, Stock Days và tỷ lệ hàng cận date (< 50% HSD) trên 3 khu vực.",
        table: {
          headers: ["Khu vực", "Sell-in / Sell-out", "Distortion", "Stock Days", "Tỷ lệ <50% HSD", "Chẩn đoán & Quyết định"],
          rows: [
            ["HCM & ĐNB", "18.5 / 19.2 tỷ", "-3.6%", "15.0 ngày", "1.8%", "Cầu thật khỏe — Ưu tiên cấp hàng tránh OOS"],
            ["Hà Nội & MB", "14.2 / 11.0 tỷ", "+29.1%", "38.3 ngày", "11.4%", "Bullwhip nặng — Ngưng ép Sell-in, kích Pull Sell-out"],
            ["Mekong", "8.4 / 8.1 tỷ", "+3.7%", "18.2 ngày", "3.1%", "Cân bằng — Duy trì nhịp giao chuẩn"],
          ],
        },
        callout: {
          type: "warning",
          title: "Hệ quả tài chính nếu không xử lý",
          text: "Tại Miền Bắc, 11.4% tồn kho dưới 50% HSD tương đương ~1.57 tỷ có nguy cơ phải hủy hoặc chiết khấu thanh lý sâu, làm âm biên lợi nhuận vùng.",
        },
      },
      {
        tag: "Slide 4/5 • Chuẩn hóa Dữ liệu Thương mại",
        frameworkRef: "Data Governance & Harmonization",
        title: "4 bẫy sai lệch dữ liệu phổ biến khi tổng hợp báo cáo FMCG",
        subtitle: "Kiểm soát chất lượng dữ liệu (Data Hygiene) trước khi đưa vào mô hình ra quyết định.",
        bullets: [
          "Bẫy 1 — Lệch đơn vị quy đổi (UOM Mismatch): Trộn lẫn Case (thùng), Pack (gói) và Kg giữa kênh MT (tính theo Pack/POS) và GT (tính theo Case/DMS).",
          "Bẫy 2 — Gross vs Net Revenue: Không khấu trừ hàng trả về (Returns), hàng hỏng (Damages) và chiết khấu thương mại trên hóa đơn (Off-invoice).",
          "Bẫy 3 — Time-lag Bias: Đối chiếu Sell-in tháng T (xuất cuối tháng) với Sell-out tháng T thay vì xét độ trễ 7–14 ngày.",
          "Bẫy 4 — Survivorship Bias: Chỉ đo doanh số trên các điểm bán đang hoạt động mà bỏ qua nhóm điểm bán đã ngưng nhập (Churn Outlets).",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết & Thực hành",
        frameworkRef: "Data → KPI → Insight → Action",
        title: "Chuẩn hóa đầu ra: Sell-in / Sell-out Performance Diagnostic",
        subtitle: "Chuyển từ đọc số thụ động sang điều phối tồn kho chủ động.",
        bullets: [
          "1. Tải bộ dữ liệu chuẩn 01_SellIn_SellOut_Report_CJ.csv để phân tích Stock Days & Distortion theo từng NPP.",
          "2. Thực hành tính nhanh các chỉ số tồn kho và độ lệch trên tab 'Thực hành Lab'.",
        ],
      },
    ],
  },
  2: {
    sessionNumber: 2,
    sessionTitle: "Strategic Category Management (ECR 8-Step & SDT)",
    durationLabel: "3 giờ • Chuẩn ECR Global & NielsenIQ",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học FMCG",
        frameworkRef: "ECR 8-Step Category Management (Brian Harris)",
        title: "Quy trình Quản trị Ngành hàng 8 bước chuẩn ECR Quốc tế",
        subtitle:
          "Nhà bán lẻ và nhà sản xuất hàng đầu (P&G, Unilever, CJ) quản trị ngành hàng như một đơn vị kinh doanh chiến lược (SBU) thay vì bán từng SKU rời rạc.",
        bullets: [
          "Pha Hoạch định (Bước 1–4): Category Definition (theo Shopper) → Category Role (Destination / Routine / Convenience / Seasonal) → Category Assessment → Category Scorecard.",
          "Pha Thực thi (Bước 5–8): Category Strategy (Traffic vs Margin) → Category Tactics (Assortment, Pricing, Promo, Space) → Implementation → Review.",
          "Nguyên tắc cốt lõi: Không tự định nghĩa ngành hàng theo dây chuyền sản xuất; phải định nghĩa theo Cây Quyết định Mua sắm của Shopper (Shopper Decision Tree - SDT).",
        ],
      },
      {
        tag: "Slide 2/5 • Hành vi Shopper & Ma trận Đầu tư",
        frameworkRef: "Shopper Decision Tree (SDT) • GE 3×2 & Fair Share Index",
        title: "Shopper Decision Tree & Ma trận GE 3×2 kết hợp Fair Share Index",
        subtitle: "Biết chính xác Shopper chọn thuộc tính nào trước khi bước đến kệ hàng và chấm điểm đầu tư định lượng.",
        formulaBox: {
          label: "GE 3×2 Score & Fair Share Index (FSI)",
          formula: "FSI = (Thị phần Brand trong Kênh / Thị phần Brand toàn thị trường) × 100",
          benchmark: "FSI < 85: Đang bán dưới tiềm năng ở kênh đó (Cơ hội tăng trưởng) • GE ≥ 3.7: Invest to Grow",
        },
        bullets: [
          "Thứ tự SDT ngành Thực phẩm Đông lạnh: Sứ mệnh bữa ăn (Bữa chính vs Ăn vặt) → Định dạng (Mandu/Chả giò/Há cảo) → Thương hiệu (Bibigo/Cầu Tre) → Trọng lượng/Giá.",
          "Gán đúng Category Role cho nhà bán lẻ: Destination (Kéo khách - Mandu Bibigo), Routine (Mua thường xuyên - Kimchi), Seasonal (Tết - Chả giò Cầu Tre).",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Danh mục CJ Foods",
        frameworkRef: "Portfolio Resource Allocation Matrix",
        title: "Phân bổ nguồn lực Trade Spend theo GE 3×2 & Fair Share Index",
        subtitle: "So sánh 4 ngành hàng chiến lược để tránh đầu tư dàn trải.",
        table: {
          headers: ["Ngành hàng (Brand)", "Category Role", "Attract / Strength", "FSI (Kênh MT vs GT)", "Chiến lược Đầu tư"],
          rows: [
            ["Mandu (Bibigo)", "Destination", "4.5 / 4.4", "GT FSI = 78 (Thấp)", "Invest to Grow — Đẩy tủ đông & sampling GT"],
            ["Kimchi (Bibigo)", "Routine", "4.2 / 4.6", "MT FSI = 115", "Invest to Grow — Bảo vệ thị phần số 1 & đa dạng size"],
            ["Chả giò (Cầu Tre)", "Seasonal / Routine", "3.6 / 3.8", "GT FSI = 104", "Maintain — Tối ưu biên lợi nhuận, tập trung cao điểm Tết"],
            ["Mì gói (Ohya!)", "Convenience / Trial", "4.0 / 2.6", "GT FSI = 62", "Build Selective — Mở rộng độ phủ GT & pack dùng thử"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Sai lầm Chiến lược cần tránh",
        frameworkRef: "Category Captaincy Pitfalls",
        title: "3 bẫy tư duy khi làm Category Review với Chuỗi MT & RSM",
        subtitle: "Lý do nhiều đề xuất của Trade Marketing bị nhà bán lẻ từ chối.",
        bullets: [
          "Chỉ nói về tăng trưởng của riêng Brand mình ('Bibigo tăng 20%') mà không chứng minh mình giúp tổng ngành hàng của nhà bán lẻ (Total Category Pool) tăng trưởng.",
          "Áp dụng cùng một Category Role cho kênh Hypermarket (Shopper tìm sự đa dạng) và Cửa hàng tiện lợi (Shopper cần tốc độ & gói nhỏ).",
          "Dùng dữ liệu tổng thị trường để thuyết phục một chuỗi siêu thị có tệp khách hàng hoàn toàn khác biệt thay vì bóc tách FSI riêng cho chuỗi đó.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết & Thực hành",
        frameworkRef: "ECR Assessment → Tactics",
        title: "Thực hành xếp hạng danh mục trên Ma trận GE 3×2",
        subtitle: "Áp dụng ngay vào danh mục sản phẩm khu vực anh/chị phụ trách.",
        bullets: [
          "1. Tải template 02_Category_GE_Matrix_CJ.csv để xem bộ trọng số chấm điểm mẫu.",
          "2. Mở tab 'Thực hành Lab' để mô phỏng điểm Attractiveness & Strength.",
        ],
      },
    ],
  },
  3: {
    sessionNumber: 3,
    sessionTitle: "Assortment Optimization (CEPs, TURF & GMROII)",
    durationLabel: "3 giờ • Chuẩn Ehrenberg-Bass & Retail Merchandising",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học FMCG",
        frameworkRef: "Category Entry Points (CEPs) • Pack-Price Architecture (PPA)",
        title: "Thiết kế Assortment theo Category Entry Points & Sứ mệnh Mua",
        subtitle:
          "Theo Jenni Romaniuk (Ehrenberg-Bass), người mua không nghĩ đến sản phẩm theo mã SKU — họ nghĩ theo tình huống tiêu dùng (CEPs: 'bữa sáng nhanh 5 phút', 'lẩu cuối tuần cùng bạn').",
        bullets: [
          "Pack-Price Architecture (PPA): Mỗi kênh cần một cấu trúc giá và kích cỡ phù hợp (Single-serve 150g–175g cho CVS, Family pack 350g–500g cho GT/MT, Bulk 1kg cho Horeca).",
          "Định luật Hiệu suất Kệ (Shelf Space Elasticity): Diện tích trưng bày có hạn; thêm SKU trùng công dụng sẽ làm giảm tốc độ quay vòng bình quân (Velocity) và tăng chi phí tồn kho.",
          "Nguyên tắc Assortment: Phải tối đa hóa tỷ lệ tiếp cận Shopper không trùng lặp (Incremental Reach) chứ không phải cộng dồn số lượng SKU.",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức Tối ưu Danh mục",
        frameworkRef: "TURF Analysis • GMROII & Velocity",
        title: "Đo lường hiệu quả SKU bằng Velocity, Contribution & GMROII",
        subtitle: "Kết hợp tốc độ bán ra và hiệu quả sinh lời trên từng đồng vốn tồn kho.",
        formulaBox: {
          label: "Velocity & GMROII (Gross Margin Return on Inventory Investment)",
          formula: "Velocity = Units Sold / Active Outlets  |  GMROII = Gross Margin ($) / Avg Inventory Cost ($)",
          benchmark: "MSL Winner: Velocity Top 30% & GMROII > 2.5 • Loser: Contribution < 2% & Không tạo Incremental Reach",
        },
        bullets: [
          "TURF (Total Unduplicated Reach & Frequency): Tìm tập hợp tối thiểu các SKU (ví dụ 5–6 SKU MSL) phủ được 85–90% nhu cầu của Shopper tại điểm bán.",
          "Chính sách 4 nhóm hành động: Keep & Expand Facing (Winner) • Regionalize (Đặc thù vùng) • Delist/Replace (Loser) • Launch with Cannibalization Guardrail (NPD).",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Tối ưu Kệ Tủ đông",
        frameworkRef: "CJ Foods VN • Tái cấu trúc MSL Kênh GT",
        title: "Loại bỏ SKU đuôi dài để giải phóng 25% sức chứa tủ đông GT",
        subtitle: "Phân tích 4 SKU mẫu tại 100 cửa hàng GT có tủ đông CJ.",
        table: {
          headers: ["SKU", "Velocity (Gói/CH/Tháng)", "Contribution", "GMROII", "Incremental Reach", "Quyết định chiến lược"],
          rows: [
            ["Bibigo Mandu Thịt 350g", "50", "38%", "3.4", "Cốt lõi (Anchor)", "MSL Bắt buộc — Cấp 2 facings ngang tầm mắt"],
            ["Bibigo Kimchi 500g", "40", "29%", "3.1", "+22% khách mới", "MSL Bắt buộc — Ghép cross-sell cạnh Mandu"],
            ["Chả giò Cầu Tre 400g", "25", "21%", "2.3", "+14% khách tiệc", "MSL Tier A/B — Đẩy mạnh dịp cuối tuần/lễ"],
            ["Há cảo Mini 1kg", "7", "4%", "0.9", "< 2% (Ăn thịt 300g)", "Delist khỏi GT — Chuyển sang kênh B2B/Horeca"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Quản trị Rủi ro Danh mục",
        frameworkRef: "Cannibalization & Complexity Cost",
        title: "Cái giá ẩn của SKU Complexity (Độ phức tạp danh mục)",
        subtitle: "Tại sao giữ các SKU bán chậm lại làm giảm doanh số của SKU bán chạy?",
        bullets: [
          "Tồn kho chết tại tủ đông GT chiếm mất diện tích của SKU Winner → gây OOS (Out-of-Stock) vào cuối tuần khi sức mua tăng cao.",
          "Tăng chi phí sản xuất, đổi mã, và tỷ lệ hàng cận date hủy bỏ trên toàn chuỗi cung ứng lạnh.",
          "Đội ngũ NVBH mất tập trung khi phải chào 25 SKU thay vì dồn lực vào 6–8 SKU MSL cốt lõi.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết & Thực hành",
        frameworkRef: "Assortment → Must-Stock-List (MSL)",
        title: "Xây dựng bảng MSL chuẩn theo Tier cửa hàng",
        subtitle: "Chuyển hóa phân tích dữ liệu thành danh mục bắt buộc cho Sales.",
        bullets: [
          "1. Tải 03_Assortment_MSL_Plan_CJ.csv để xem cấu trúc phân tầng MSL theo Tier A/B/C và MT/CVS.",
          "2. Dùng tab 'Thực hành Lab' để kiểm tra ngưỡng Winner/Loser của từng SKU.",
        ],
      },
    ],
  },
  4: {
    sessionNumber: 4,
    sessionTitle: "Commercial Execution & Perfect Store Science",
    durationLabel: "3 giờ • Chuẩn NielsenIQ Perfect Store & Shopper Psychology",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học FMCG",
        frameworkRef: "Shopper Attention Science • Distinctive Brand Assets (DBAs)",
        title: "Tâm lý học Điểm bán: Cuộc chiến 3–7 giây trước kệ hàng",
        subtitle:
          "Nghiên cứu Eye-tracking trong ngành FMCG cho thấy 70% quyết định chọn thương hiệu diễn ra tại điểm bán và người mua chỉ dành trung bình 3–7 giây quét kệ.",
        bullets: [
          "Distinctive Brand Assets (DBAs — Jenni Romaniuk): Màu xanh/vàng đặc trưng của Bibigo, nhận diện Cầu Tre phải đồng bộ trên bao bì, wobbler và header tủ đông để kích hoạt trí nhớ tức thì.",
          "Nguyên tắc Cân bằng Trưng bày (SOVS vs SOM): Share of Visible Shelf (tỷ lệ mặt trưng bày) phải ≥ Share of Market (thị phần). Nếu SOVS < SOM, thương hiệu sẽ mất thị phần tự nhiên.",
          "Vùng Vàng (Eye-Level Zone — cao 1.2m–1.6m): Tạo tốc độ bán cao hơn 35–50% so với kệ dưới cùng.",
        ],
      },
      {
        tag: "Slide 2/5 • Mô hình Perfect Store & Phantom Inventory",
        frameworkRef: "NielsenIQ Perfect Store Framework",
        title: "Chấm điểm Perfect Store & Truy vết Phantom Inventory",
        subtitle: "Đo lường chất lượng thực thi toàn diện thay vì chỉ kiểm đếm sự hiện diện.",
        formulaBox: {
          label: "Perfect Store Execution Index (PSEI)",
          formula: "PSEI = 40%×OSA + 25%×Planogram (Eye-level/Facing) + 20%×POSM/DBAs + 15%×Pricing Compliance",
          benchmark: "Perfect Store: ≥ 90% • Cần cải thiện: 75–89% • OOS > 5% làm mất trung bình 30–40% doanh số tiềm năng",
        },
        bullets: [
          "Phantom Inventory (Tồn kho ma): Hệ thống DMS/ERP báo cửa hàng vẫn còn hàng, nhưng thực tế ngoài tủ đông trống rỗng (hàng nằm trong kho sau hoặc sai số kiểm kê) → hệ thống không đặt hàng mới.",
          "Shopper OOS Reaction: Khi SKU Bibigo hết hàng, ~45% shopper sẽ mua ngay thương hiệu đối thủ, ~30% bỏ qua không mua — tổn thất kép cả doanh số lẫn thói quen.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Audit Điểm bán",
        frameworkRef: "CJ Foods VN • Phân tích chênh lệch Doanh số theo Execution",
        title: "Chứng minh tác động của Perfect Store lên Velocity tuần",
        subtitle: "Đối chiếu 2 nhóm cửa hàng có cùng quy mô lưu lượng khách tại TP.HCM.",
        table: {
          headers: ["Chỉ số Audit", "Nhóm Perfect Store (PSEI ≥ 90%)", "Nhóm Lỗi Thực thi (PSEI < 70%)", "Chênh lệch hiệu suất"],
          rows: [
            ["OSA (SKU MSL trên kệ)", "98% (không OOS cuối tuần)", "65% (OOS Bibigo Mandu 350g)", "-33 điểm % OSA"],
            ["SOVS (Tỷ lệ mặt tủ đông)", "42% (ngang tầm mắt, sạch)", "18% (bị che bởi hàng khác)", "Giảm 57% khả năng nhìn thấy"],
            ["Pricing & POSM", "Đúng giá niêm yết + Wobbler rõ", "Không bảng giá / POSM cũ", "Shopper ngại hỏi giá"],
            ["Doanh số bình quân/CH/tháng", "4.8 triệu VND", "1.9 triệu VND", "Gấp 2.52 lần doanh số"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Quản trị Thực địa (Field Execution)",
        frameworkRef: "Closed-Loop Execution Governance",
        title: "Vòng lặp khép kín giữa Trade Marketing – Coach – DMS",
        subtitle: "Biến dữ liệu ảnh chụp thực địa thành hành động sửa lỗi trong 48 giờ.",
        bullets: [
          "Audit có trọng tâm: Không chấm điểm mọi cửa hàng như nhau; ưu tiên 20% cửa hàng Tier A đóng góp 70% doanh số vùng.",
          "Đo ROI của POSM & Tủ đông: Theo dõi Sell-out 4 tuần trước và sau khi lắp đặt tủ đông/display; cửa hàng có Velocity dưới ngưỡng sau 60 ngày phải thu hồi/luân chuyển thiết bị.",
          "Kết hợp hệ thống Coach (ABCD) khi SS đi thị trường để sửa tận gốc thói quen sắp xếp và châm hàng của NVBH.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết & Thực hành",
        frameworkRef: "Visibility + Availability + Affordability",
        title: "Thực hành chấm điểm Perfect Store Scorecard",
        subtitle: "Áp dụng bộ tiêu chí chuẩn vào công tác audit điểm bán.",
        bullets: [
          "1. Tải checklist 04_Commercial_Execution_Checklist_CJ.csv để chuẩn hóa biểu mẫu audit.",
          "2. Chuyển sang tab 'Thực hành Lab' để chạy mô phỏng tính điểm Compliance cho cửa hàng.",
        ],
      },
    ],
  },
  5: {
    sessionNumber: 5,
    sessionTitle: "Distribution & Route-to-Market (ACV, PCV & SPWD)",
    durationLabel: "3 giờ • Chuẩn NielsenIQ Distribution Analytics",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học FMCG",
        frameworkRef: "NielsenIQ Distribution Metrics: ND vs ACV vs PCV",
        title: "Vượt qua bẫy 'Độ phủ số lượng': Numeric vs Weighted (ACV/PCV)",
        subtitle:
          "Đếm số lượng điểm bán (Numeric Distribution) dễ dẫn đến ngộ nhận chiến lược. Trong FMCG chuẩn quốc tế, giá trị thực nằm ở ACV và PCV.",
        bullets: [
          "Numeric Distribution (ND%): % số cửa hàng có bán sản phẩm trên tổng vũ trụ điểm bán (Universe). Coi tiệm tạp hóa nhỏ ngang bằng siêu thị lớn.",
          "ACV% (All Commodity Volume / Weighted Distribution): % tổng doanh số bán lẻ của các cửa hàng có bán sản phẩm trên tổng doanh số toàn thị trường.",
          "PCV% (Product Category Volume): % tổng doanh số riêng ngành hàng (VD: thực phẩm đông lạnh) do các cửa hàng có bán sản phẩm của mình nắm giữ.",
        ],
      },
      {
        tag: "Slide 2/5 • Chỉ số Chất lượng Phân phối",
        frameworkRef: "SPWD (Sales Per Point of Weighted Distribution)",
        title: "Chẩn đoán Execution Gap bằng ma trận ND% – ACV% & SPWD",
        subtitle: "Phân biệt rõ vấn đề 'Thiếu độ phủ' với vấn đề 'Sản phẩm không quay vòng'.",
        formulaBox: {
          label: "SPWD & Coverage Quality",
          formula: "SPWD = Total Brand Sales / Weighted Distribution (ACV %)  |  Coverage % = (AO / Universe) × 100",
          benchmark: "ACV > ND + 15%: Đang phủ tốt điểm bán lớn • ND > ACV + 15%: Tắc ở điểm bán nhỏ (Cost-to-Serve cao)",
        },
        bullets: [
          "Nếu ACV tăng nhưng SPWD giảm mạnh: Cảnh báo sản phẩm mới mở vào các cửa hàng không phù hợp tệp khách hoặc đang ăn thịt SKU cũ.",
          "Rolling AO (90 ngày) & Churn Rate: Tỷ lệ điểm bán mua lần đầu rồi ngưng mua (1-time buyers) phản ánh chất lượng mở điểm bán kém.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Route-to-Market",
        frameworkRef: "CJ Foods VN • Phân tích Khoảng trống Phân phối Vùng",
        title: "So sánh ND%, ACV% và Cost-to-Serve trên 3 thị trường trọng điểm",
        subtitle: "Cùng là tăng doanh số, nhưng mỗi vùng đòi hỏi một đòn bẩy RTM hoàn toàn khác nhau.",
        table: {
          headers: ["Khu vực", "ND % (AO/Univ)", "ACV % (Trọng số)", "SPWD (Triệu/%)", "VPO (Triệu/Đơn)", "Chiến lược RTM tối ưu"],
          rows: [
            ["HCM Nội thành", "75.8%", "88.0%", "66.2", "3.20", "Đã phủ điểm lớn — Tập trung tăng VPO & Cross-sell"],
            ["Miền Trung", "48.0%", "41.0%", "50.9", "2.90", "Thiếu độ phủ điểm bán lớn (ACV thấp) — Mở mới Key GT"],
            ["Đông Nam Bộ", "70.0%", "52.0%", "43.6", "1.80", "ND > ACV (phủ nhiều tiệm nhỏ) — Tối ưu tuyến & nâng Drop Size"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Quản trị Hiệu quả Tuyến bán hàng",
        frameworkRef: "Cost-to-Serve & Outlet Segmentation",
        title: "Cân bằng giữa Mở rộng Độ phủ và Chi phí Phục vụ (Cost-to-Serve)",
        subtitle: "Tránh bẫy chạy KPI số lượng điểm bán ảo làm phình chi phí logistics.",
        bullets: [
          "Phân tầng tần suất viếng thăm (Call Frequency) theo tiềm năng doanh số: Tier A (F4 - 4 lần/tháng), Tier B (F2), Tier C (F1 hoặc Telesales/B2B App).",
          "Không ép NVBH mở mới cửa hàng nhỏ lẻ bằng đơn hàng 1–2 gói chỉ để đạt chỉ tiêu AO cuối tháng — tỷ lệ Churn tháng sau thường > 60%.",
          "Tách riêng mạng lưới lạnh (Cold-chain RTM cho Bibigo/Cầu Tre) và mạng lưới khô (Ambient RTM cho Mì Ohya!) để tối ưu tải trọng xe.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết & Thực hành",
        frameworkRef: "Reach × Frequency × Drop Size",
        title: "Lập Distribution Plan theo khu vực & kênh",
        subtitle: "Xác định chính xác vùng cần mở AO vs vùng cần tăng VPO.",
        bullets: [
          "1. Tải 05_Distribution_Plan_RTM_CJ.csv để xem ma trận phân tích 7 khu vực/kênh.",
          "2. Thực hành tính Coverage % và VPO trên tab 'Thực hành Lab'.",
        ],
      },
    ],
  },
  6: {
    sessionNumber: 6,
    sessionTitle: "Precision RGM & Trade Promotion ROI Modeling",
    durationLabel: "3 giờ • Chuẩn McKinsey Precision RGM & Econometrics",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học FMCG",
        frameworkRef: "McKinsey Precision RGM • Price Waterfall",
        title: "Sự thật từ McKinsey: 50–60% Trade Promotion trong FMCG bị lỗ",
        subtitle:
          "Trade spend thường là khoản chi lớn thứ 2 trên P&L (chiếm tới 15–20% doanh thu gộp). Nếu chỉ nhìn tổng doanh số tăng trong tuần khuyến mãi, doanh nghiệp rất dễ tự lừa dối mình.",
        bullets: [
          "Chỉ đo lường trên Doanh số tăng thêm ròng (Net Incremental Volume), KHÔNG đo trên tổng doanh số trong kỳ khuyến mãi.",
          "Price Waterfall: Phải trừ đủ chiết khấu hóa đơn (Off-invoice), hỗ trợ trưng bày (Display allowance), phí niêm yết, hàng tặng và chi phí logistics phát sinh.",
          "Mục tiêu chiến lược: Khuyến mãi tốt phải tuyển được người mua mới (New Penetration) hoặc tăng tần suất dùng, không phải tài trợ cho khách hàng trung thành tích trữ giá rẻ (Pantry Loading).",
        ],
      },
      {
        tag: "Slide 2/5 • Mô hình Kinh tế lượng Khuyến mãi",
        frameworkRef: "Baseline Decomposition & Price Elasticity (PED)",
        title: "Phân rã Baseline, Cannibalization, Post-Promo Dip & Độ co giãn giá",
        subtitle: "Công thức tính Net-Net ROI chuẩn cho mọi chương trình Trade Promotion.",
        formulaBox: {
          label: "Net Incremental & Price Elasticity of Demand (PED)",
          formula: "Net Incremental = (Promo − Baseline) − Cannibalization − Post-Promo Dip  |  PED = %ΔQ / %ΔP",
          benchmark: "ROI ròng > 0% mới có lãi • Nếu |PED| < 1.0 (cầu ít co giãn): Tuyệt đối hạn chế giảm giá trực tiếp (Price-off)",
        },
        bullets: [
          "Baseline Volume: Đường cầu tự nhiên nếu không có khuyến mãi (ước lượng từ 4–8 tuần bình thường có điều chỉnh mùa vụ).",
          "Post-Promo Dip (Hố sụt sau khuyến mãi): Khách hàng mua trữ hàng tuần này nên 2–3 tuần sau không mua lại — phải trừ phần hụt này khỏi hiệu quả chiến dịch.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Mô phỏng P&L Khuyến mãi",
        frameworkRef: "CJ Foods VN • Post-Evaluation Hai Cơ chế Promo",
        title: "Vì sao giảm giá 15% lại lỗ -46% ROI dù doanh số tăng +30%?",
        subtitle: "So sánh trực diện Price-off vs Bonus Pack + Display trên cùng mức Baseline 400 triệu.",
        table: {
          headers: ["Chỉ tiêu P&L (Triệu VND)", "CT A: Giảm giá 15% (Price-off)", "CT B: Mua 2 Tặng 1 + Display", "Phân tích RGM"],
          rows: [
            ["Baseline / Promo Sales", "400 / 520 (+30% Gross)", "400 / 620 (+55% Gross)", "CT B tạo độ nâng (Lift) cao hơn"],
            ["Trừ Cannibalization & Post-Dip", "-45 tr (Tích trữ & ăn thịt)", "-20 tr (Chủ yếu khách mới)", "Price-off bị Pantry Loading nặng"],
            ["Net Incremental Sales", "75 triệu (thực tăng)", "200 triệu (thực tăng)", "Chênh lệch thực chất 2.67x"],
            ["Lợi nhuận gộp tăng thêm (35%)", "26.3 triệu", "70.0 triệu", "CT A không đủ bù chi phí chiết khấu"],
            ["Tổng Chi phí KM & Net ROI", "Chi phí 78 tr → ROI = -66%", "Chi phí 58 tr → ROI = +21%", "Loại bỏ Price-off, nhân rộng CT B"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Xây dựng Lịch Khuyến mãi Zero-Based",
        frameworkRef: "McKinsey Zero-Based Trade Calendar",
        title: "Chuyển từ 'Copy-Paste lịch năm ngoái' sang Zero-Based RGM",
        subtitle: "4 nguyên tắc kỷ luật cho Trade Marketing & KAM khi duyệt ngân sách.",
        bullets: [
          "Loại bỏ các chương trình lặp lại theo thói quen có ROI âm liên tiếp 2 kỳ (Value Destroyers).",
          "Ưu tiên cơ chế điều kiện (Conditional Trade Spend): Chỉ trả thưởng/chiết khấu khi điểm bán đạt đúng chuẩn trưng bày hoặc mở thêm SKU MSL.",
          "Kiểm soát chênh lệch giá giữa các kênh (Channel Price Conflict) để ngăn hàng giá rẻ từ MT/Đại lý tràn sang phá giá kênh GT.",
          "Bắt buộc lập Post-Evaluation trong vòng 14 ngày sau khi kết thúc chương trình.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết & Thực hành",
        frameworkRef: "Pre-Evaluation & Post-Evaluation",
        title: "Thực hành tính Uplift % & Promotion ROI",
        subtitle: "Kiểm tra tính khả thi tài chính trước khi trình ký ngân sách khuyến mãi.",
        bullets: [
          "1. Tải 06_Trade_Promo_ROI_Template_CJ.csv để xem bảng tính ROI đầy đủ các kịch bản.",
          "2. Mở tab 'Thực hành Lab' để tính nhanh Uplift % và Net ROI.",
        ],
      },
    ],
  },
  7: {
    sessionNumber: 7,
    sessionTitle: "Performance Decomposition & Variance Bridge",
    durationLabel: "3 giờ • Chuẩn Kantar Panel & McKinsey Variance Bridge",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học FMCG",
        frameworkRef: "Kantar Worldpanel Decomposition • Commercial Revenue Tree",
        title: "Phân tách Nguyên nhân Gốc: Brand Pull vs Execution Push",
        subtitle:
          "Báo cáo (Reporting) chỉ mô tả quá khứ; Phân tích (Analysis) cô lập chính xác biến số nào gây ra biến động doanh số để giao đúng việc cho đúng bộ phận.",
        bullets: [
          "Góc nhìn Consumer (Kantar Panel): Revenue = Penetration (Số hộ mua) × Frequency (Số lần mua/năm) × Volume per Trip (Lượng mua/lần) × Average Price.",
          "Góc nhìn RTM / Sales (DMS): Revenue = Active Outlets (AO) × Call Strike Rate (Tỷ lệ đơn thành công) × Drop Size (Giá trị/đơn).",
          "Kết nối 2 góc nhìn: Nếu Penetration giảm → Vấn đề Brand/Media/Giá; Nếu AO hoặc Drop Size giảm → Vấn đề tuyến Sales/OOS/MSL.",
        ],
      },
      {
        tag: "Slide 2/5 • Mô hình Thác nước (Variance Bridge)",
        frameworkRef: "Price – Volume – Mix – Distribution Decomposition",
        title: "Phân rã chênh lệch doanh số bằng Revenue Variance Bridge",
        subtitle: "Lượng hóa đóng góp bằng tiền của từng yếu tố thay vì nhận xét định tính.",
        formulaBox: {
          label: "Revenue Variance Decomposition",
          formula: "ΔRevenue = ΔDistribution (AO) + ΔFrequency + ΔDrop Size (Mix & Volume) + ΔNet Price",
          benchmark: "Mọi biến động > ±5% so với Baseline/Target phải được bóc tách xuống cấp Top 20% NPP/SKU (Quy luật Pareto)",
        },
        bullets: [
          "Price Effect: Do tăng/giảm giá bán hoặc thay đổi tỷ lệ chiết khấu.",
          "Mix Effect: Do tỷ trọng bán dịch chuyển giữa SKU biên cao (Bibigo) và SKU biên thấp, hoặc giữa gói nhỏ và gói lớn.",
          "Volume / Distribution Effect: Do mất điểm bán (Churn) hoặc OOS tại các điểm bán trọng yếu.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Business Review",
        frameworkRef: "CJ Foods VN • Giải mã mức hụt -840 triệu ở Vùng B",
        title: "Truy vết nguyên nhân doanh số Vùng B giảm -16.8% MoM",
        subtitle: "Tác động thực tế của từng nhánh trên Cây Logic Doanh thu.",
        table: {
          headers: ["Thành phần phân rã", "Kỳ trước", "Kỳ này", "Biến động %", "Đóng góp vào ΔDoanh số", "Bộ phận chịu trách nhiệm"],
          rows: [
            ["Active Outlets (AO)", "1,000 CH", "980 CH", "-2.0%", "-100 triệu (12% mức giảm)", "SS — Rà soát 20 CH ngưng mua"],
            ["Frequency (Đơn/tháng)", "2.50 lần", "2.40 lần", "-4.0%", "-196 triệu (23% mức giảm)", "NVBH — Siết kỷ luật đi tuyến"],
            ["Drop Size (Triệu/đơn)", "2.00 tr", "1.77 tr", "-11.5%", "-544 triệu (65% mức giảm)", "Trade & ASM — Mất SKU gói lớn & OOS"],
            ["Tổng Doanh số", "5.00 tỷ", "4.16 tỷ", "-16.8%", "-840 triệu (100%)", "Tập trung 65% nguồn lực vào Drop Size"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Kiến trúc Hệ thống Báo cáo",
        frameworkRef: "Decision-Driven Report Hierarchy",
        title: "Thiết kế Report Hierarchy theo Chu kỳ Ra quyết định",
        subtitle: "Tránh tình trạng gửi một file Excel 50 cột cho tất cả các cấp.",
        bullets: [
          "Daily Tactical (NVBH / SS): Cảnh báo nóng điểm bán sắp rời bỏ (Churn Risk), OOS tại Tier A, tỷ lệ viếng thăm tuyến.",
          "Weekly Operational (ASM / Trade): Stock Days NPP, tiến độ Execution Compliance, theo dõi Burn Rate ngân sách Promo.",
          "Monthly Strategic (RSM / Commercial Director - MBR): Variance Bridge vs Plan/LY, Category Share, Net Promo ROI và Action Plan bù số.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết & Thực hành",
        frameworkRef: "What Happened → Why → What's Next",
        title: "Thực hành phân rã Cây Logic Doanh thu",
        subtitle: "Tìm đúng driver chiếm 65–80% biến động doanh số.",
        bullets: [
          "1. Tải 07_Performance_Logic_Tree_CJ.csv để xem cấu trúc bảng phân rã variance.",
          "2. Chuyển sang tab 'Thực hành Lab' để chạy mô phỏng Logic Tree.",
        ],
      },
    ],
  },
  8: {
    sessionNumber: 8,
    sessionTitle: "Executive Data Storytelling (Minto Pyramid & SCQA)",
    durationLabel: "3 giờ • Chuẩn McKinsey Minto Pyramid Principle",
    slides: [
      {
        tag: "Slide 1/5 • Nền tảng Khoa học Giao tiếp Quản trị",
        frameworkRef: "Barbara Minto Pyramid Principle • Cognitive Load Theory",
        title: "Nguyên lý Kim tự tháp Minto: Answer-First cho Lãnh đạo",
        subtitle:
          "Lãnh đạo cấp cao (RSM, Director, Channel Owner) ra quyết định dưới áp lực thời gian. Cách trình bày 'kể lể quy trình từ đầu đến cuối' làm tăng tải nhận thức (Cognitive Load) và đánh mất sự tập trung.",
        bullets: [
          "Top-Down Communication (Answer-First): Đưa Kết luận & Đề xuất hành động lên ngay Slide đầu tiên và ngay trên Tiêu đề (Action Title), sau đó mới chứng minh bằng các nhánh dữ liệu MECE.",
          "Nguyên tắc MECE (Mutually Exclusive, Collectively Exhaustive): Các luận điểm bổ trợ không chồng chéo lên nhau và bao quát trọn vẹn vấn đề.",
          "Khung SCQA: Situation (Bối cảnh chung đồng thuận) → Complication (Điểm nghẽn/Rủi ro) → Question (Câu hỏi quản trị) → Answer (Đề xuất cụ thể).",
        ],
      },
      {
        tag: "Slide 2/5 • Kiến trúc Slide & Trực quan hóa",
        frameworkRef: "Pre-attentive Attributes & Visual Encoding",
        title: "Thiết kế Slide Chuẩn Executive: Action Title + Pre-attentive Visual",
        subtitle: "Biến dữ liệu phức tạp thành thông điệp nhìn hiểu trong 5 giây.",
        formulaBox: {
          label: "Quy tắc 3 thành phần của 1 Executive Slide",
          formula: "1 Action Title (Kết luận định lượng) + 1 Biểu đồ đúng loại (Pre-attentive Highlight) + 1 Callout Action",
          benchmark: "Không dùng Pie Chart > 4 phần • Dùng Waterfall cho Variance Bridge • Dùng màu xám cho nền, màu nhấn cho điểm bất thường",
        },
        bullets: [
          "Waterfall Chart: Tốt nhất để giải thích cầu nối từ Target đến Actual (Variance Bridge).",
          "Scatter / Quadrant Matrix: Tốt nhất để phân nhóm NPP/SKU (VD: Velocity vs Margin, ND% vs ACV%).",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study Chuyển đổi Slide MBR",
        frameworkRef: "CJ Foods VN • Before vs After Executive Review",
        title: "Nâng cấp Slide Báo cáo từ 'Xuất Excel' lên 'Ra Quyết định'",
        subtitle: "So sánh trực tiếp cách trình bày cho buổi họp Monthly Business Review (MBR).",
        table: {
          headers: ["Thành phần", "Slide truyền thống (Kém hiệu quả)", "Slide Chuẩn Minto / RGM (Thuyết phục)"],
          rows: [
            ["Action Title", "Báo cáo tình hình bán hàng Bibigo Quý 3", "Bibigo Q3 hụt 12% Plan (-2.1 tỷ) do tắc tồn kho 38 ngày ở 12 NPP Miền Bắc — Đề xuất gói Pull 250tr"],
            ["Visual", "Bảng 12 cột x 25 dòng cỡ chữ 9pt", "Waterfall Bridge chỉ rõ 65% mức hụt đến từ Drop Size + Khoanh đỏ 12 NPP trọng điểm"],
            ["Decision Ask", "Không rõ cần sếp duyệt gì", "Xin duyệt chuyển 250tr ngân sách Sell-in sang Combo Pull để thu hồi 1.8 tỷ trong 14 ngày"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Ma trận Ưu tiên Hành động",
        frameworkRef: "Impact vs Feasibility Decision Matrix",
        title: "Đóng gói Đề xuất bằng Ma trận Tác động Tài chính × Khả thi",
        subtitle: "Giúp Management phê duyệt ngay tại phòng họp.",
        bullets: [
          "Quick Wins (Tác động P&L cao / Triển khai < 14 ngày): Khôi phục OSA tại Top 20% cửa hàng Tier A, tái phân bổ tồn kho giữa các NPP cùng vùng.",
          "Strategic Bets (Tác động cao / Cần đầu tư 1–3 tháng): Mở rộng mạng lưới tủ đông ở vùng có FSI < 80, tái thiết kế gói Combo theo CEPs.",
          "Luôn gắn mỗi đề xuất với 3 thông số: Ngân sách cần xin – KPI cam kết (có thời hạn) – Người chịu trách nhiệm chính (Owner).",
        ],
      },
      {
        tag: "Slide 5/5 • Hoàn thành Khóa học",
        frameworkRef: "Full Commercial Analytics Pipeline",
        title: "Làm chủ toàn bộ Pipeline: Data → KPI → Insight → Action",
        subtitle: "Hoàn thành thực hành và bài thi cuối khóa để nhận Chứng chỉ CJ Academy.",
        bullets: [
          "1. Tải khung chuẩn 08_Data_Storytelling_Outline_CJ.md cho buổi báo cáo MBR tiếp theo.",
          "2. Mở tab 'Thực hành Lab' để lắp ghép một Executive Slide chuẩn SCQA.",
          "3. Hoàn thành ≥ 80% tiến độ bài học và làm bài Kiểm tra cuối khóa ở thanh bên trái để nhận Chứng chỉ.",
        ],
      },
    ],
  },
};

interface TradeSlideDeckProps {
  lessonTitle: string;
  onOpenLab: () => void;
  onOpenAttachments: () => void;
  attachmentCount: number;
  onSlideChange?: (slideIndex: number, totalSlides: number) => void;
}

export function TradeSlideDeck({
  lessonTitle,
  onOpenLab,
  onOpenAttachments,
  attachmentCount,
  onSlideChange,
}: TradeSlideDeckProps) {
  const sessionNum = detectSessionNumber(lessonTitle);
  const deck = TRADE_SLIDE_DECKS[sessionNum] || TRADE_SLIDE_DECKS[1];
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = deck.slides[slideIdx] || deck.slides[0];
  const total = deck.slides.length;

  const goToSlide = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(total - 1, nextIdx));
    setSlideIdx(clamped);
    onSlideChange?.(clamped, total);
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      {/* Top Deck Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F2942] px-5 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0056D2] text-xs font-extrabold">
            B{deck.sessionNumber}
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-blue-200">
              <Layers className="h-3.5 w-3.5" />
              <span>BÀI GIẢNG TƯƠNG TÁC • {deck.durationLabel}</span>
            </div>
            <h3 className="text-sm font-bold text-white sm:text-base">{deck.sessionTitle}</h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-blue-100">
            Slide {slideIdx + 1} / {total}
          </span>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div className="min-h-[400px] bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-5 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#0056D2]">
            <BookOpen className="h-3.5 w-3.5" />
            {slide.tag}
          </span>
          {slide.frameworkRef && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              <Award className="h-3 w-3 text-amber-600" />
              {slide.frameworkRef}
            </span>
          )}
        </div>

        <h4 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          {slide.title}
        </h4>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{slide.subtitle}</p>

        {/* Formula Box */}
        {slide.formulaBox && (
          <div className="mt-5 rounded-xl border border-blue-200 bg-[#0F2942] p-4 text-white shadow-xs">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <TrendingUp className="h-3.5 w-3.5" />
              {slide.formulaBox.label}
            </div>
            <div className="mt-1.5 font-mono text-xs font-bold text-white sm:text-sm">
              {slide.formulaBox.formula}
            </div>
            <div className="mt-2 border-t border-white/15 pt-2 text-xs text-blue-100">
              <span className="font-semibold text-emerald-300">Ngưỡng chuẩn:</span>{" "}
              {slide.formulaBox.benchmark}
            </div>
          </div>
        )}

        {/* Data Table */}
        {slide.table && (
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                <tr>
                  {slide.table.headers.map((h) => (
                    <th key={h} className="px-3.5 py-2.5 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {slide.table.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-blue-50/40">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 ${
                          cIdx === 0 ? "font-bold text-slate-900" : "text-slate-700"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Bullets */}
        {slide.bullets && slide.bullets.length > 0 && (
          <div className="mt-5 space-y-2.5">
            {slide.bullets.map((b, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-800 shadow-2xs"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0056D2]" />
                <span className="leading-relaxed">{b}</span>
              </div>
            ))}
          </div>
        )}

        {/* Callout */}
        {slide.callout && (
          <div
            className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm ${
              slide.callout.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {slide.callout.type === "warning" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <div>
              <div className="font-bold">{slide.callout.title}</div>
              <p className="mt-0.5 leading-relaxed opacity-90">{slide.callout.text}</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Slide Controls + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={slideIdx === 0}
            onClick={() => goToSlide(slideIdx - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Slide trước
          </button>

          <div className="hidden items-center gap-1.5 px-2 sm:flex">
            {deck.slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => goToSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slideIdx ? "w-6 bg-[#0056D2]" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={slideIdx === total - 1}
            onClick={() => goToSlide(slideIdx + 1)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0056D2] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#00419E] disabled:opacity-40"
          >
            Slide tiếp <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAttachments}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5 text-[#0056D2]" />
            Tài liệu ({attachmentCount})
          </button>
          <button
            type="button"
            onClick={onOpenLab}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-[#0F2942] shadow-xs hover:bg-amber-400"
          >
            <Calculator className="h-3.5 w-3.5" />
            Thực hành Lab &amp; Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
