"use client";

import { useState } from "react";
import {
  AlertTriangle,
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
    sessionTitle: "Trade Value Chain & Data Analytics Fundamentals",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Chuỗi giá trị thương mại tại CJ Foods Việt Nam",
        subtitle:
          "Hiểu dòng chảy hàng hóa và dữ liệu từ nhà máy đến người tiêu dùng cuối để tránh 'mù dữ liệu' giữa Sell-in và Sell-out.",
        bullets: [
          "Dòng chảy 6 mắt xích: Nhà máy CJ (Hiệp Phước/Cầu Tre) → Nhà phân phối (NPP) → Đội ngũ Sales (SO/SS/ASM) → Điểm bán (GT/MT/CVS) → Shopper → Consumer.",
          "Sell-in (CJ xuất cho NPP) ≠ Sell-out (NPP bán ra điểm bán). Nếu chỉ nhìn Sell-in sẽ dễ bỏ sót tồn kho ảo tại kho NPP.",
          "Dữ liệu đầu vào chuẩn tại CJ: DMS/eSales (GT), POS/ePOS (MT như WinMart, BachHoaXanh, AEON), và báo cáo RTM/SNS.",
        ],
        callout: {
          type: "tip",
          title: "Nguyên tắc vàng cho Trade & Sales",
          text: "Sell-in tạo doanh số ngắn hạn, nhưng Sell-out mới tạo sức khỏe thương hiệu và dòng tiền bền vững cho NPP.",
        },
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "Đo lường sức khỏe tồn kho: Stock Days & Sell-out Ratio",
        subtitle: "Kiểm soát tồn kho NPP đặc biệt quan trọng với ngành hàng mát/đông lạnh CJ (Bibigo, Cầu Tre).",
        formulaBox: {
          label: "Số ngày tồn kho (Stock Days)",
          formula: "Stock Days = (Tồn kho cuối kỳ NPP / Sell-out bình quân ngày)",
          benchmark: "Chuẩn CJ Foods: Hàng đông lạnh/mát 14–21 ngày • Hàng khô (Mì Ohya!) 20–28 ngày",
        },
        bullets: [
          "Descriptive (Chuyện gì xảy ra?): Sell-out tháng này giảm 12% tại Miền Tây.",
          "Diagnostic (Tại sao?): Phân rã thấy do OOS Bibigo Mandu 350g tại 18 NPP.",
          "Predictive (Dự báo): Nếu không bổ sung, tuần tới mất thêm 1.4 tỷ doanh số.",
          "Prescriptive (Hành động): Chuyển tồn kho vùng lân cận và mở đơn ưu tiên cho 18 NPP.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "Ví dụ thực tế: Đọc dữ liệu Sell-in vs Sell-out Quý 3",
        subtitle: "So sánh 3 khu vực trên hệ thống DMS để phát hiện điểm nghẽn tồn kho.",
        table: {
          headers: ["Khu vực", "Sell-in (Tỷ)", "Sell-out (Tỷ)", "Tồn kho (Tỷ)", "Stock Days", "Tình trạng"],
          rows: [
            ["HCM & Đông Nam Bộ", "18.5", "19.2", "9.6", "15 ngày", "Khỏe (Ưu tiên bổ sung)"],
            ["Hà Nội & Miền Bắc", "14.2", "11.0", "13.8", "38 ngày", "Cảnh báo tồn cao"],
            ["Mekong", "8.4", "8.1", "4.8", "18 ngày", "Ổn định"],
          ],
        },
        callout: {
          type: "warning",
          title: "Phát hiện từ bảng số liệu",
          text: "Miền Bắc có Stock Days = 38 ngày (vượt ngưỡng 21 ngày). Nếu tiếp tục ép Sell-in cuối tháng sẽ gây cận date và NPP ngưng nhập hàng tháng sau.",
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "3 lỗi phổ biến khi đọc báo cáo thương mại",
        subtitle: "Checklist rà soát trước khi gửi báo cáo lên ASM/RSM hoặc Management.",
        bullets: [
          "Lỗi 1: Cộng gộp Sell-in và Sell-out hoặc nhầm đơn vị Thùng (Case) với Gói/Kg khi so sánh giữa kênh MT và GT.",
          "Lỗi 2: Chỉ báo cáo 'Doanh số giảm 10%' mà không phân rã theo NPP, Kênh, hoặc SKU để chỉ ra nguyên nhân gốc.",
          "Lỗi 3: Bỏ qua hàng cận date / hàng trả về khi tính Sell-out ròng (Net Sell-out).",
        ],
        callout: {
          type: "tip",
          title: "Hành động ngay sau buổi 1",
          text: "Tải file 01_SellIn_SellOut_Report_CJ.csv, lọc các NPP có Stock Days > 25 ngày và thử tính trên tab Thực hành Lab.",
        },
      },
      {
        tag: "Slide 5/5 • Tổng kết buổi 1",
        title: "Đầu ra bắt buộc: Sell-in / Sell-out Performance Report",
        subtitle: "Hoàn thành chuỗi thực hành bên dưới để mở khóa kiến thức buổi 2.",
        bullets: [
          "1. Nắm chắc 4 cấp độ phân tích: Descriptive → Diagnostic → Predictive → Prescriptive.",
          "2. Tải biểu mẫu CSV của buổi 1 ở thanh tài nguyên bên dưới.",
          "3. Chuyển sang tab 'Thực hành Lab' để tính Stock Days và làm câu hỏi kiểm tra nhanh.",
        ],
      },
    ],
  },
  2: {
    sessionNumber: 2,
    sessionTitle: "Trade Category Management",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Quản trị Ngành hàng (Category Management) tại CJ Foods",
        subtitle: "Phân bổ đúng nguồn lực Trade & Sales vào ngành hàng có tăng trưởng cao và lợi thế cạnh tranh rõ rệt.",
        bullets: [
          "Cấu trúc 6 tầng: Industry (Thực phẩm chế biến) → Category (Há cảo/Mandu, Kimchi, Chả giò, Mì) → Brand (Bibigo, Cầu Tre, Ohya!) → Variant → Pack Size → SKU.",
          "Phân loại theo Shopper Mission: Bữa ăn nhanh gia đình, Tiệc/Sum họp cuối tuần, Ăn vặt tiện lợi.",
          "Không đầu tư dàn trải: phải xếp hạng ngành hàng để dồn ngân sách POSM, tủ đông và khuyến mãi.",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "Ma trận GE 3×2 đánh giá danh mục ngành hàng",
        subtitle: "Kết hợp Sức hấp dẫn thị trường (Market Attractiveness) và Năng lực cạnh tranh CJ (Competitive Strength).",
        formulaBox: {
          label: "Điểm Ma trận GE 3×2 (Thang 1–5)",
          formula: "Attractiveness = 0.5×Quy mô + 0.5×Tốc độ tăng trưởng | Strength = 0.5×Thị phần + 0.5×Độ phủ",
          benchmark: "≥ 3.7: Cao • 2.5–3.6: Trung bình • < 2.5: Thấp",
        },
        bullets: [
          "Invest to Grow (Cao / Cao): Dồn lực tủ đông, PG sampling, display điểm bán lớn.",
          "Selectively Invest / Maintain (Trung bình): Giữ độ phủ ổn định, tối ưu chi phí promo.",
          "Defend / Harvest (Thấp): Cắt SKU đuôi dài, không đốt ngân sách trưng bày.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "Xếp hạng 4 ngành hàng chủ lực của CJ Foods trên GE 3×2",
        subtitle: "Dữ liệu minh họa phân bổ ngân sách Trade Marketing theo vai trò ngành hàng.",
        table: {
          headers: ["Ngành hàng / Brand", "Attractiveness", "Strength", "Chiến lược GE", "Trọng tâm thực thi"],
          rows: [
            ["Mandu (Bibigo)", "4.5", "4.4", "Invest to Grow", "Mở rộng tủ đông & sampling MT/GT"],
            ["Kimchi (Bibigo)", "4.2", "4.6", "Invest to Grow", "Giữ số 1 thị phần, đa dạng size"],
            ["Chả giò (Cầu Tre)", "3.6", "3.8", "Maintain / Selective", "Tập trung mùa vụ Tết & siêu thị"],
            ["Mì gói (Ohya!)", "4.0", "2.6", "Build Selective", "Tăng điểm bán GT & trial pack"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "Sai lầm khi xây dựng Category Plan",
        subtitle: "Những điểm cần tránh khi trình bày Category Review với Management.",
        bullets: [
          "Đánh giá theo cảm tính ('Tôi thấy hàng này bán được') thay vì chấm điểm định lượng trên thang 1–5.",
          "Dùng chung một chiến lược cho cả kênh MT (nơi shopper tìm đa dạng) và kênh GT (nơi tiệm tạp hóa có diện tích tủ hạn chế).",
          "Không tách riêng nhóm ngành hàng chủ lực (Traffic Driver) và nhóm tạo biên lợi nhuận (Margin Builder).",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết buổi 2",
        title: "Thực hành chấm điểm Ma trận GE 3×2",
        subtitle: "Áp dụng ngay trên dữ liệu ngành hàng CJ Foods VN.",
        bullets: [
          "1. Tải file 02_Category_GE_Matrix_CJ.csv để xem bộ tiêu chí chấm điểm mẫu.",
          "2. Mở tab 'Thực hành Lab' để nhập điểm Attractiveness & Strength và xem phân loại tự động.",
        ],
      },
    ],
  },
  3: {
    sessionNumber: 3,
    sessionTitle: "Assortment Strategy & Optimization",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Tối ưu danh mục SKU (Assortment) & Must-Stock-List (MSL)",
        subtitle: "Đưa đúng SKU vào đúng loại cửa hàng để tối đa hóa doanh số trên mỗi mét kệ / tủ đông.",
        bullets: [
          "MSL (Must-Stock-List) là danh sách SKU bắt buộc phải có mặt tại từng nhóm cửa hàng (Tier A/B/C, MT/GT).",
          "Đặt quá nhiều SKU bán chậm vào tủ đông GT làm chiếm chỗ của SKU chủ lực, gây OOS hàng bán chạy.",
          "Nguyên tắc 80/20: thường 20–30% SKU Winner tạo ra 70–80% doanh số tại điểm bán.",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "Đánh giá SKU Winner vs Loser bằng Velocity & Contribution",
        subtitle: "Hai chỉ số cốt lõi để quyết định Giữ – Tăng – Thay thế – Loại bỏ SKU.",
        formulaBox: {
          label: "Tốc độ bán chuẩn hóa (Velocity)",
          formula: "Velocity = Tổng sản lượng bán (Gói/Tháng) / Số điểm bán có hàng (Active Outlets)",
          benchmark: "Winner: Velocity cao & Contribution ≥ 8% • Loser: Velocity thấp & Contribution < 2%",
        },
        bullets: [
          "Keep & Grow (Winner): Đưa vào MSL bắt buộc, ưu tiên vị trí ngang tầm mắt.",
          "Niche / Seasonal: Chỉ phân phối ở kênh MT lớn hoặc theo mùa vụ (Tết, Trung Thu).",
          "Delist / Replace (Loser): Cắt khỏi điểm bán nhỏ để nhường chỗ cho SKU mới tiềm năng.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "Phân loại danh mục SKU Đông lạnh tại kênh GT",
        subtitle: "Dữ liệu giả lập 4 SKU điển hình tại 100 điểm bán có tủ đông CJ.",
        table: {
          headers: ["SKU", "Active Outlets", "Sản lượng/tháng", "Velocity", "Contribution", "Quyết định"],
          rows: [
            ["Bibigo Mandu Thịt 350g", "95", "4,750 gói", "50 gói/CH", "38%", "MSL Bắt buộc (Winner)"],
            ["Bibigo Kimchi 500g", "90", "3,600 gói", "40 gói/CH", "29%", "MSL Bắt buộc (Winner)"],
            ["Chả giò Cầu Tre Rế 400g", "70", "1,750 gói", "25 gói/CH", "21%", "MSL Tier A/B"],
            ["Há cảo Mini Gói lớn 1kg", "35", "245 gói", "7 gói/CH", "4%", "Chỉ giữ ở MT/Horeca"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "3 lỗi khi xây dựng MSL cho đội ngũ Sales",
        subtitle: "Cách làm MSL thực tế để SS và NVBH thực thi được ngoài thị trường.",
        bullets: [
          "Đưa quá 12–15 SKU vào MSL cho tiệm tạp hóa nhỏ → chủ tiệm từ chối nhập vì không đủ diện tích tủ.",
          "Không tách MSL theo vùng miền (khẩu vị Miền Bắc vs Miền Nam khác nhau về độ cay/ngọt).",
          "Không cập nhật MSL theo quý khiến SKU mới ra mắt không được đưa vào KPI mở điểm bán.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết buổi 3",
        title: "Xây dựng Assortment Plan chuẩn CJ",
        subtitle: "Tải template và kiểm tra thử SKU của khu vực anh/chị.",
        bullets: [
          "1. Tải file 03_Assortment_MSL_Plan_CJ.csv để xem bảng phân bổ MSL theo Tier cửa hàng.",
          "2. Dùng tab 'Thực hành Lab' để nhập số liệu SKU và xem hệ thống phân loại Winner/Loser.",
        ],
      },
    ],
  },
  4: {
    sessionNumber: 4,
    sessionTitle: "Commercial Execution Excellence",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Thực thi thương mại xuất sắc tại điểm bán (Point of Sale)",
        subtitle: "Chiến lược hay trên giấy sẽ vô nghĩa nếu sản phẩm hết hàng trên kệ hoặc trưng bày sai chuẩn.",
        bullets: [
          "3 trụ cột thực thi: Availability (Có hàng - OSA) • Visibility (Thấy rõ - POSM/Planogram) • Affordability (Đúng giá - Pricing).",
          "Shopper quyết định mua tới 60–70% ngay tại điểm bán nếu nhìn thấy sản phẩm sạch đẹp, đủ hàng, rõ giá.",
          "Dữ liệu thực thi được ghi nhận qua ảnh chụp check-in trên DMS/Coach mỗi lần NVBH viếng thăm.",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "Bộ 4 KPI chấm điểm thực thi điểm bán",
        subtitle: "Cách tính điểm Compliance tổng hợp cho từng cửa hàng và từng tuyến bán hàng.",
        formulaBox: {
          label: "Execution Compliance Score",
          formula: "Score = 40%×OSA + 25%×Planogram + 20%×POSM + 15%×Đúng giá niêm yết",
          benchmark: "≥ 90%: Xuất sắc • 75–89%: Cần kèm cặp • < 75%: Báo động mất doanh số",
        },
        bullets: [
          "OSA % = (Số SKU MSL đang có hàng trên kệ / Tổng số SKU MSL) × 100%.",
          "OOS % = 100% - OSA %. Chỉ cần OOS 2 SKU chủ lực là doanh số cửa hàng giảm 25–35%.",
          "Pricing Compliance: Không bán phá giá dưới giá sàn hoặc bán cao quá mức làm chậm vòng quay.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "Audit thực thi tại 2 cửa hàng GT ở HCM",
        subtitle: "So sánh tác động của việc thiếu OSA và sai Planogram lên doanh số tuần.",
        table: {
          headers: ["Hạng mục", "Cửa hàng A (Chuẩn)", "Cửa hàng B (Lỗi thực thi)", "Tác động"],
          rows: [
            ["OSA (Bibigo & Cầu Tre)", "100% (8/8 SKU)", "62.5% (5/8 SKU - OOS Mandu)", "Mất 35% đơn hàng"],
            ["Planogram tủ đông", "Đặt 2 mặt ngang tầm mắt", "Bị hàng đối thủ che lấp", "Giảm nhận diện"],
            ["POSM / Wobbler", "Đầy đủ, bảng giá mới", "Rách, thiếu bảng giá promo", "Shopper không biết KM"],
            ["Điểm Compliance", "96% (Đạt chuẩn)", "64% (Cần SS hỗ trợ ngay)", "Chênh lệch 2.4x doanh số"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "Checklist khắc phục lỗi thực thi ngoài thị trường",
        subtitle: "Dành cho SS/ASM khi đi kiểm tra thực địa (Coach).",
        bullets: [
          "Hàng còn trong kho sau nhưng ngoài tủ đông đã hết (Phantom Inventory) → NVBH phải kiểm tra & châm hàng lên tủ ngay.",
          "Treo POSM ở góc khuất hoặc dán chồng lên chương trình đã hết hạn từ quý trước.",
          "Không đo hiệu quả sau khi đầu tư POSM: cửa hàng có trưng bày đẹp nhưng Sell-out không tăng cần xem lại vị trí hoặc giá.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết buổi 4",
        title: "Thực hành chấm điểm Execution Scorecard",
        subtitle: "Kiểm tra nhanh năng lực audit điểm bán.",
        bullets: [
          "1. Tải checklist 04_Commercial_Execution_Checklist_CJ.csv để dùng khi đi thị trường.",
          "2. Mở tab 'Thực hành Lab' để chấm điểm Compliance cho một cửa hàng mẫu.",
        ],
      },
    ],
  },
  5: {
    sessionNumber: 5,
    sessionTitle: "Sales & Distribution Strategy",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Chiến lược Phân phối & Mở rộng Độ phủ (RTM)",
        subtitle: "Tăng trưởng bền vững đến từ việc mở đúng điểm bán chất lượng và tăng giá trị mỗi đơn hàng.",
        bullets: [
          "3 đòn bẩy tăng trưởng doanh số phân phối: Reach (Độ phủ) × Frequency (Tần suất mua) × Drop Size / VPO (Giá trị/đơn).",
          "Độ phủ rộng nhưng Active Outlets (AO) thấp nghĩa là mở điểm bán ảo, khách chỉ mua 1 lần rồi ngưng.",
          "Phân biệt Numeric Distribution (% số cửa hàng có hàng) và Weighted Distribution (% cửa hàng có sức mua lớn có hàng).",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "4 chỉ số vàng trong quản trị Distribution",
        subtitle: "Theo dõi hằng tuần trên hệ thống DMS & RTM.",
        formulaBox: {
          label: "Công thức Phân phối cốt lõi",
          formula: "Coverage % = (AO / Universe) × 100  |  VPO = Tổng doanh số / Số đơn hàng (hoặc AO)",
          benchmark: "Coverage mục tiêu: ≥ 70% vũ trụ điểm bán • Tỷ lệ đơn hàng thành công (Strike Rate) ≥ 45%",
        },
        bullets: [
          "Active Outlet (AO): Điểm bán có phát sinh ít nhất 1 đơn hàng trong tháng.",
          "Rolling AO (90 ngày): Điểm bán còn hoạt động trong 3 tháng gần nhất — đo độ giữ chân khách hàng.",
          "VPO (Volume/Value Per Outlet): Tăng VPO bằng bán kèm (Cross-sell Bibigo + Cầu Tre).",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "Tìm khoảng trống phân phối (Distribution Gap) theo Vùng",
        subtitle: "So sánh dữ liệu 3 vùng để quyết định mở mới hay tăng VPO.",
        table: {
          headers: ["Khu vực", "Universe", "AO tháng", "Coverage %", "VPO (Triệu)", "Ưu tiên hành động"],
          rows: [
            ["HCM Nội thành", "2,400", "1,820", "75.8%", "3.2", "Tăng VPO bằng Cross-sell SKU mới"],
            ["Miền Trung", "1,500", "720", "48.0%", "2.9", "Mở mới AO (Coverage đang thấp)"],
            ["Đông Nam Bộ", "1,800", "1,260", "70.0%", "1.8", "Tăng Drop Size (VPO đang thấp)"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "Những sai lầm khi lập Distribution Plan",
        subtitle: "Cách tránh chạy theo số lượng điểm bán ảo.",
        bullets: [
          "Ép NVBH mở thật nhiều điểm bán mới cuối tháng với đơn hàng 1–2 gói chỉ để đạt KPI Coverage → tháng sau không phát sinh đơn lặp lại.",
          "Bỏ quên nhóm khách hàng cũ đã ngưng mua 60 ngày (Churn Outlets) trong khi đi tìm khách mới đắt đỏ hơn.",
          "Không tách tuyến bán hàng có tủ đông và tuyến hàng khô (Mì Ohya!).",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết buổi 5",
        title: "Lập Distribution Plan trên dữ liệu thật",
        subtitle: "Thực hành tính Coverage và VPO ngay.",
        bullets: [
          "1. Tải biểu mẫu 05_Distribution_Plan_RTM_CJ.csv để phân tích khoảng trống phân phối.",
          "2. Chuyển sang tab 'Thực hành Lab' để nhập Universe, AO, Doanh số và xem chẩn đoán tự động.",
        ],
      },
    ],
  },
  6: {
    sessionNumber: 6,
    sessionTitle: "Trade Promotion Strategy & Optimization",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Chiến lược Khuyến mãi Thương mại (Trade Promotion)",
        subtitle: "Biến ngân sách khuyến mãi từ 'chi phí đốt tiền' thành khoản đầu tư sinh lời có đo lường ROI.",
        bullets: [
          "2 nhóm mục tiêu khác nhau: Push Sell-in (Chiết khấu sản lượng cho NPP/Đại lý) vs Pull Sell-out (Giảm giá, tặng kèm, sampling cho người tiêu dùng).",
          "Nếu chỉ chạy giảm giá liên tục, người mua sẽ quen chờ khuyến mãi (Forward Buying) và làm xói mòn biên lợi nhuận.",
          "Mọi chương trình khuyến mãi phải được đánh giá dựa trên Doanh số tăng thêm thực sự (Incremental Volume), không phải tổng doanh số.",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "Đo lường Uplift % và Promotion ROI",
        subtitle: "Phân biệt Base Volume (bán tự nhiên) và Incremental Volume (tăng thêm nhờ khuyến mãi).",
        formulaBox: {
          label: "Uplift % & Promotion ROI",
          formula: "Uplift % = (Promo Vol - Base Vol) / Base Vol × 100  |  ROI = (Lợi nhuận tăng thêm - Chi phí KM) / Chi phí KM",
          benchmark: "Uplift tốt: ≥ 30–50% • ROI > 0 (dương) mới hòa vốn & có lãi; ROI < 0 là chương trình lỗ",
        },
        bullets: [
          "Base Volume: Mức bán trung bình 4–8 tuần bình thường trước khi chạy khuyến mãi.",
          "Cannibalization (Ăn thịt nội bộ): Giảm giá Mandu 350g làm giảm bán Mandu 500g → phải trừ phần hụt này khi tính Net Uplift.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "So sánh 2 chương trình Trade Promo cho Mì Ohya!",
        subtitle: "Vì sao chương trình có doanh số cao hơn lại có thể bị lỗ ROI?",
        table: {
          headers: ["Chỉ số", "CT A: Chiết khấu 15% giá", "CT B: Mua 2 tặng 1 + Display"],
          rows: [
            ["Base Sales", "400 triệu", "400 triệu"],
            ["Promo Sales", "520 triệu", "620 triệu"],
            ["Uplift %", "+30% (+120 triệu)", "+55% (+220 triệu)"],
            ["Chi phí KM (Biên 35%)", "78 triệu (lỗ biên)", "65 triệu (hàng tặng + POSM)"],
            ["ROI thực tế", "-46% (Lỗ nặng)", "+18% (Có lãi & tăng trial)"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "4 dấu hiệu của một chương trình khuyến mãi thất bại",
        subtitle: "Checklist Post-Evaluation sau mỗi đợt chạy Promotion.",
        bullets: [
          "Đẩy hàng quá mạnh trước ngày kết thúc khuyến mãi rồi tuần sau doanh số rơi tự do (Post-promo Dip).",
          "NPP ôm hàng giá khuyến mãi rồi bán ra ở giá thường, người tiêu dùng không được hưởng lợi.",
          "Không đối chiếu lượng hàng tặng/chiết khấu trên DMS với hóa đơn thực tế.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết buổi 6",
        title: "Tính toán Promotion ROI trước và sau khi chạy",
        subtitle: "Áp dụng công thức chuẩn vào chiến dịch của bạn.",
        bullets: [
          "1. Tải template 06_Trade_Promo_ROI_Template_CJ.csv để lưu hồ sơ Post-Evaluation.",
          "2. Mở tab 'Thực hành Lab' để tính nhanh Uplift % và ROI cho kịch bản khuyến mãi.",
        ],
      },
    ],
  },
  7: {
    sessionNumber: 7,
    sessionTitle: "Performance Analysis And Reporting",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Từ Báo cáo (Reporting) sang Phân tích (Analysis)",
        subtitle: "Khác biệt giữa người xuất file Excel và một Trade Marketer / ASM sắc bén nằm ở khả năng tìm nguyên nhân gốc.",
        bullets: [
          "Reporting chỉ trả lời 'Cái gì đã xảy ra?' (Doanh số tháng 11 đạt 92% chỉ tiêu).",
          "Analysis trả lời 'Tại sao xảy ra?' và 'Tháng tới làm gì để bù lại?' bằng cách phân rã dữ liệu.",
          "Luôn dùng 3 góc nhìn: So sánh (vs Target / vs Last Year) – Xu hướng (Trend 12 tuần) – Phân rã (Drill-down).",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "Cây Logic Doanh thu (Revenue Logic Tree)",
        subtitle: "Chẻ nhỏ doanh số thành các biến số vận hành để biết chính xác nút thắt nằm ở đâu.",
        formulaBox: {
          label: "Cây Logic Doanh thu FMCG",
          formula: "Doanh số = Active Outlets (AO) × Tần suất mua (Frequency) × Giá trị/Đơn (Drop Size)",
          benchmark: "Mỗi biến số giảm > 5% so với kỳ trước đều phải khoanh vùng nguyên nhân cấp SKU/NPP",
        },
        bullets: [
          "Nếu AO giảm → Vấn đề mở mới/giữ chân điểm bán hoặc thiếu hàng tại NPP.",
          "Nếu Frequency giảm → NVBH đi tuyến không đều hoặc thiếu chương trình nhắc mua lại.",
          "Nếu Drop Size giảm → Thiếu SKU lớn/combo hoặc mất trưng bày dẫn đến khách mua ít đi.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "Phân rã nguyên nhân doanh số Vùng B giảm 15%",
        subtitle: "So sánh Kỳ trước vs Kỳ này trên Cây Logic Doanh thu.",
        table: {
          headers: ["Biến số", "Kỳ trước", "Kỳ này", "Thay đổi %", "Kết luận gốc"],
          rows: [
            ["Active Outlets (AO)", "1,000 CH", "980 CH", "-2.0%", "Không phải nguyên nhân chính"],
            ["Frequency (Đơn/tháng)", "2.5 lần", "2.4 lần", "-4.0%", "Giảm nhẹ"],
            ["Drop Size (Triệu/đơn)", "2.00 tr", "1.77 tr", "-11.5%", "NGUYÊN NHÂN CHÍNH: Mất đơn SKU lớn"],
            ["Tổng Doanh số", "5.00 tỷ", "4.16 tỷ", "-16.8%", "Cần đẩy combo & khôi phục MSL"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "Report Hierarchy cho từng cấp quản lý",
        subtitle: "Đưa đúng số liệu cho đúng người đọc.",
        bullets: [
          "Cấp NVBH / SS (Hằng ngày): Tập trung AO, Strike Rate, OOS theo từng tuyến đường.",
          "Cấp ASM / Trade (Hằng tuần): Tập trung Stock Days NPP, Execution Score, tiến độ Promo.",
          "Cấp RSM / Management (Hằng tháng - MBR): Tập trung Market Share, Category Growth, ROI & Action Plan.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết buổi 7",
        title: "Thực hành phân rã Cây Logic Doanh thu",
        subtitle: "Tìm đúng driver gây tăng/giảm doanh số chỉ trong 30 giây.",
        bullets: [
          "1. Tải template 07_Performance_Logic_Tree_CJ.csv để áp dụng cho báo cáo tuần.",
          "2. Chuyển sang tab 'Thực hành Lab' để chạy mô phỏng Logic Tree.",
        ],
      },
    ],
  },
  8: {
    sessionNumber: 8,
    sessionTitle: "Data Storytelling for Trade",
    durationLabel: "3 giờ • 5 Slide cốt lõi",
    slides: [
      {
        tag: "Slide 1/5 • Mục tiêu & Bối cảnh",
        title: "Kể chuyện bằng dữ liệu thương mại (Data Storytelling)",
        subtitle: "Biến hàng chục bảng Excel thành một câu chuyện thuyết phục để Management phê duyệt ngân sách.",
        bullets: [
          "Người nghe (RSM, Director, Channel Owner) chỉ có 3–5 phút để hiểu vấn đề và ra quyết định.",
          "Không đổ toàn bộ bảng số lên slide — mỗi slide chỉ truyền tải 1 thông điệp hành động (Action Title).",
          "Kết hợp 3 yếu tố: Data (Bằng chứng) + Narrative (Mạch truyện logic) + Visual (Biểu đồ làm nổi bật điểm chốt).",
        ],
      },
      {
        tag: "Slide 2/5 • Công thức & Ngưỡng chuẩn",
        title: "Khung kể chuyện SCQA & Action Title",
        subtitle: "Cấu trúc chuẩn quốc tế cho mọi bài trình bày Business Review.",
        formulaBox: {
          label: "Cấu trúc SCQA",
          formula: "Situation (Bối cảnh) → Complication (Vấn đề/Cơ hội) → Question (Câu hỏi) → Answer (Đề xuất)",
          benchmark: "Tiêu đề Slide phải là KẾT LUẬN (VD: 'Mất 1.2 tỷ do OOS tại 15 NPP'), không đặt tiêu đề chung chung ('Báo cáo tháng 11')",
        },
        bullets: [
          "Chọn đúng biểu đồ: Xu hướng thời gian → Line Chart; So sánh hạng mục → Bar Chart; Cơ cấu → Stacked Bar.",
          "Dùng màu nhấn (Xanh CJ / Đỏ cảnh báo) vào đúng cột dữ liệu cần người xem chú ý.",
        ],
      },
      {
        tag: "Slide 3/5 • Case Study CJ Foods VN",
        title: "Ví dụ chuyển đổi Slide 'Chưa đạt' thành 'Chuẩn Executive'",
        subtitle: "So sánh cách đặt tiêu đề và cấu trúc 1 slide báo cáo MBR.",
        table: {
          headers: ["Thành phần", "Slide kiểu cũ (Khó hiểu)", "Slide Data Storytelling (Thuyết phục)"],
          rows: [
            ["Tiêu đề Slide", "Báo cáo doanh số Bibigo Q3", "Bibigo Q3 hụt 12% target chủ yếu do OOS kênh GT Miền Tây"],
            ["Dữ liệu hiển thị", "Bảng 15 cột x 30 dòng chữ nhỏ", "Biểu đồ cột 3 vùng + khoanh đỏ 18 NPP bị OOS"],
            ["Đề xuất (Next Step)", "Không có / Ghi chung 'Cố gắng hơn'", "Cấp 250 triệu bổ sung hàng & thưởng NVBH khôi phục AO trong 14 ngày"],
          ],
        },
      },
      {
        tag: "Slide 4/5 • Bẫy thường gặp & Hành động",
        title: "4 lỗi khiến bài thuyết trình dữ liệu mất điểm",
        subtitle: "Rà soát trước khi bước vào buổi họp Monthly Business Review.",
        bullets: [
          "Đặt tiêu đề slide là tên bảng ('Biểu đồ Sell-out') khiến sếp phải tự đoán ý nghĩa.",
          "Dùng biểu đồ tròn (Pie Chart) với hơn 5 lát cắt khiến mắt không so sánh được.",
          "Đưa ra vấn đề mà không có phương án giải quyết kèm ngân sách và timeline cụ thể.",
        ],
      },
      {
        tag: "Slide 5/5 • Tổng kết toàn khóa",
        title: "Hoàn thành toàn bộ Pipeline: Data → KPI → Insight → Action",
        subtitle: "Sẵn sàng thi cuối khóa và nhận Chứng chỉ CJ Academy!",
        bullets: [
          "1. Tải khung chuẩn 08_Data_Storytelling_Outline_CJ.md cho bài trình bày tiếp theo.",
          "2. Dùng tab 'Thực hành Lab' để lắp ghép một Executive Slide hoàn chỉnh.",
          "3. Sau khi hoàn thành ≥ 80% bài học, mở bài Kiểm tra cuối khóa ở thanh bên trái để nhận chứng chỉ.",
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
}

export function TradeSlideDeck({
  lessonTitle,
  onOpenLab,
  onOpenAttachments,
  attachmentCount,
}: TradeSlideDeckProps) {
  const sessionNum = detectSessionNumber(lessonTitle);
  const deck = TRADE_SLIDE_DECKS[sessionNum] || TRADE_SLIDE_DECKS[1];
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = deck.slides[slideIdx] || deck.slides[0];
  const total = deck.slides.length;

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
      <div className="min-h-[380px] bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-5 sm:p-8">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#0056D2]">
          <BookOpen className="h-3.5 w-3.5" />
          {slide.tag}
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
            <div className="mt-1.5 font-mono text-sm font-bold text-white sm:text-base">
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
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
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
                onClick={() => setSlideIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slideIdx ? "w-6 bg-[#0056D2]" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={slideIdx === total - 1}
            onClick={() => setSlideIdx((i) => Math.min(total - 1, i + 1))}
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
