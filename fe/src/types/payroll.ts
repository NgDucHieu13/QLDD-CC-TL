export interface PayrollPolicy {
  policy_id: number;
  policy_name: string;
  hourly_rate: number;
  ot_multiplier: number;
  leave_paid_multiplier: number;
  leave_unpaid_multiplier: number;
  rounding_rule: string;
  effective_from: string;
  effective_to: string;
  is_active: boolean | number;
}

export interface PayrollRun {
  payroll_run_id: number;
  run_name: string;
  period_from: string;
  period_to: string;
  status: string;
  policy_id: number;
  locked_at: string | null;
}

export interface Payslip {
  payslip_id: number;
  payroll_run_id: number;
  id_user: number;
  total_work_hours: number;
  total_ot_hours: number;
  total_leave_hours: number;
  gross_salary: number;
  deductions: number;
  net_salary: number;
  pdf_path: string;
}

export type CreatePayrollPolicyInput = PayrollPolicy;
export type CreatePayrollRunInput = PayrollRun;
export type CreatePayslipInput = Payslip;
