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
