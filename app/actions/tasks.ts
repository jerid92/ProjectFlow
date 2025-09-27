'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { TaskStatus } from '@/types/database';

export interface CreateTaskData {
  title: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string;
  project_id: string;
}

export interface UpdateTaskData {
  id: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string;
}

export async function createTask(formData: FormData) {
  try {
    const supabase = await createClient();
    
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: 'You must be logged in to create tasks' };
    }

    // Extract data from FormData
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const status = (formData.get('status') as TaskStatus) || 'todo';
    const due_date = formData.get('due_date') as string;
    const project_id = formData.get('project_id') as string;

    // Validate required fields
    if (!title?.trim()) {
      return { error: 'Task title is required' };
    }

    if (!project_id) {
      return { error: 'Project ID is required' };
    }

    // Validate status
    const validStatuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
    if (!validStatuses.includes(status)) {
      return { error: 'Invalid status. Must be one of: todo, in_progress, done' };
    }

    // Create the task
    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        title: title.trim(),
        description: description?.trim() || null,
        status,
        due_date: due_date || null,
        project_id,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating task:', error);
      return { error: 'Failed to create task' };
    }

    // Revalidate the project page to show the new task
    revalidatePath(`/project/${project_id}`);
    
    return { success: true, task };
  } catch (error) {
    console.error('Error in createTask:', error);
    return { error: 'Internal server error' };
  }
}

export async function updateTask(formData: FormData) {
  try {
    const supabase = await createClient();
    
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: 'You must be logged in to update tasks' };
    }

    // Extract data from FormData
    const id = formData.get('id') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const status = formData.get('status') as TaskStatus;
    const due_date = formData.get('due_date') as string;

    if (!id) {
      return { error: 'Task ID is required' };
    }

    // Validate status if provided
    if (status) {
      const validStatuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
      if (!validStatuses.includes(status)) {
        return { error: 'Invalid status. Must be one of: todo, in_progress, done' };
      }
    }

    // Build update object with only provided fields
    const updateData: any = {};
    if (title) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim() || null;
    if (status) updateData.status = status;
    if (due_date !== undefined) updateData.due_date = due_date || null;

    // Update the task
    const { data: task, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating task:', error);
      return { error: 'Failed to update task' };
    }

    // Revalidate the project page
    revalidatePath(`/project/${task.project_id}`);
    
    return { success: true, task };
  } catch (error) {
    console.error('Error in updateTask:', error);
    return { error: 'Internal server error' };
  }
}

export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  try {
    const supabase = await createClient();
    
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: 'You must be logged in to update tasks' };
    }

    // Validate status
    const validStatuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
    if (!validStatuses.includes(status)) {
      return { error: 'Invalid status. Must be one of: todo, in_progress, done' };
    }

    // Update the task status
    const { data: task, error } = await supabase
      .from('tasks')
      .update({ status })
      .eq('id', taskId)
      .select()
      .single();

    if (error) {
      console.error('Error updating task status:', error);
      return { error: 'Failed to update task status' };
    }

    // Revalidate the project page
    revalidatePath(`/project/${task.project_id}`);
    
    return { success: true, task };
  } catch (error) {
    console.error('Error in updateTaskStatus:', error);
    return { error: 'Internal server error' };
  }
}

export async function deleteTask(taskId: string) {
  try {
    const supabase = await createClient();
    
    // Get the current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: 'You must be logged in to delete tasks' };
    }

    // First get the task to get the project_id for revalidation
    const { data: task, error: fetchError } = await supabase
      .from('tasks')
      .select('project_id')
      .eq('id', taskId)
      .single();

    if (fetchError) {
      console.error('Error fetching task:', fetchError);
      return { error: 'Task not found' };
    }

    // Delete the task
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      console.error('Error deleting task:', error);
      return { error: 'Failed to delete task' };
    }

    // Revalidate the project page
    revalidatePath(`/project/${task.project_id}`);
    
    return { success: true };
  } catch (error) {
    console.error('Error in deleteTask:', error);
    return { error: 'Internal server error' };
  }
}
