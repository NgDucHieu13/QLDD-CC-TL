export interface Assignment {
  assignment_id: number;
  id_user: number;
  task_id: number;
  assigned_date: string;
  end_date: string;
  status: 'Đang làm' | 'Hoàn thành' | 'Đã chuyển';
  full_name?: string;
  task_name?: string;
  project_id?: number;
  project_name?: string;
}

export type CreateAssignmentInput = Omit<Assignment, 'assignment_id' | 'full_name' | 'task_name' | 'project_id' | 'project_name'>;
