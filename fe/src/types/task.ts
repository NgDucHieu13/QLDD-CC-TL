export interface Task {
  task_id: number;
  project_id: number;
  project_name?: string;
  task_name: string;
  description: string;
  status: 'Todo' | 'In Progress' | 'Done' | 'Blocked';
  estimate_hours: number;
  start_date: string;
  end_date: string;
}

export type CreateTaskInput = Omit<Task, 'task_id' | 'project_name'>;
