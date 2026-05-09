export interface Project {
  project_id: number;
  project_name: string;
  description: string;
  pm_id: number;
  start_date: string;
  end_date: string;
  status: 'Planning' | 'In Progress' | 'Completed' | 'On Hold';
}

export type CreateProjectInput = Omit<Project, 'project_id'>;