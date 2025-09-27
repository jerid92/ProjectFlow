import { createClient } from '@/utils/supabase/server';
import { Project, Task, TaskStatus, ProjectMember } from '@/types/database';
import { notFound } from 'next/navigation';
import ProjectDetailsPageClient from '@/app/project/id/ProjectDetailsPageClient';

interface ProjectDetailsPageProps {
  params: {
    id: string;
  };
}

// Server Component that fetches data
export default async function ProjectDetailsPage({ params }: ProjectDetailsPageProps) {
  const supabase = await createClient();
  const projectId = params.id;

  // Fetch project details
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .single();

  if (projectError || !project) {
    notFound();
  }

  // Check if current user is an admin for this project
  const { data: { user } } = await supabase.auth.getUser();
  let isAdmin = false;
  
  if (user) {
    const { data: membership } = await supabase
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', user.id)
      .single();
    
    isAdmin = membership?.role === 'admin';
  }

  // Fetch all tasks for this project
  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (tasksError) {
    console.error('Error fetching tasks:', tasksError);
  }

  // Fetch project members with user details
  const { data: members, error: membersError } = await supabase
    .from('project_members')
    .select(`
      *,
      profiles:user_id (
        id,
        email,
        username
      )
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });

  if (membersError) {
    console.error('Error fetching members:', membersError);
  }

  // Get task counts by status
  const taskCounts = {
    todo: tasks?.filter(task => task.status === 'todo').length || 0,
    in_progress: tasks?.filter(task => task.status === 'in_progress').length || 0,
    done: tasks?.filter(task => task.status === 'done').length || 0,
  };

  return (
    <ProjectDetailsPageClient 
      project={project}
      tasks={tasks || []}
      taskCounts={taskCounts}
      isAdmin={isAdmin}
      projectId={projectId}
      members={members || []}
    />
  );
}

// Generate static params for static generation (optional)
export async function generateStaticParams() {
  const supabase = await createClient();
  
  const { data: projects } = await supabase
    .from('projects')
    .select('id');

  return projects?.map((project) => ({
    id: project.id,
  })) || [];
}

// Metadata for SEO
export async function generateMetadata({ params }: ProjectDetailsPageProps) {
  const supabase = await createClient();
  const projectId = params.id;

  const { data: project } = await supabase
    .from('projects')
    .select('name, description')
    .eq('id', projectId)
    .single();

  return {
    title: project?.name || 'Project Details',
    description: project?.description || 'View project details and tasks',
  };
}
