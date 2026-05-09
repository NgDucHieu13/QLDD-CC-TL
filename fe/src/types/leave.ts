export interface Leave {
  leave_id: number;
  id_user: number;
  leave_type: string;
  from_date: string;
  to_date: string;
  leave_hours: number;
  status: string;
  approved_by: number | null;
  reason: string;
  employee_name?: string;
  approver_name?: string;
}

export type CreateLeaveInput = Omit<Leave, 'employee_name' | 'approver_name'>;
