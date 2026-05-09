export interface Timesheet {
  timesheet_id: number;
  id_user: number;
  employee_name?: string;
  task_id: number;
  task_name?: string;
  work_date: string;
  work_hours: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  approved_by?: number;
  approver_name?: string;
}

export type CreateTimesheetInput = Omit<Timesheet, 'timesheet_id' | 'employee_name' | 'task_name' | 'approver_name'>;
