export const JOB_ROLES = [
  { code: "SM", label: "SM (Sales Manager)", desc: "Quản lý kinh doanh khu vực" },
  { code: "SS", label: "SS (Sales Supervisor)", desc: "Giám sát bán hàng thị trường" },
  { code: "ASM", label: "ASM (Area Sales Manager)", desc: "Quản lý bán hàng vùng" },
  { code: "KAM", label: "KAM (Key Account Manager)", desc: "Quản lý khách hàng trọng điểm (MT)" },
  { code: "RSM", label: "RSM (Regional Sales Manager)", desc: "Giám đốc bán hàng miền" },
  { code: "Trade", label: "Trade (Trade Marketing)", desc: "Tiếp thị thương mại & điểm bán" },
  { code: "SO", label: "SO (Sales Operations)", desc: "Vận hành & Sales Excellence" },
] as const;

export type JobRoleCode = (typeof JOB_ROLES)[number]["code"];

export function getJobRoleLabel(code: string): string {
  return JOB_ROLES.find((r) => r.code === code)?.label ?? code;
}
