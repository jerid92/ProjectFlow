// Database type definitions for ProjectFlow

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type ProjectRole = 'admin' | 'member';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  task_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  role: ProjectRole;
  created_at: string;
  updated_at: string;
  profiles?: {
    id: string;
    email: string;
    username: string;
  };
}

export interface Profile {
  id: string;
  email: string;
  username: string;
  created_at: string;
  updated_at: string;
}
