export type RoleStatus = 'live' | 'applied' | 'interviewing' | 'researching' | 'closed';

export interface Metric {
  key: string;
  value: string;
  filled: boolean;
}

export interface Role {
  id: string;
  company: string;
  title: string;
  url: string;
  status: RoleStatus;
  salary: string;
  location: string;
  dateAdded: string;
  notes: string;
  metrics: Metric[];
  submitted: boolean;
}

export type TaskStatus = 'backlog' | 'in_progress' | 'blocked' | 'in_review' | 'done';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  tags: string[];
  assignee: string | null;
  blocked_reason: string | null;
  project: string;
  updated_at: string;
  days_stale: number;
}
