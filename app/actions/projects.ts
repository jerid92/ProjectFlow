'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  
  if (!name || name.trim() === '') {
    return { error: 'Project name is required' };
  }
  
  try {
    const { data, error } = await supabase
      .from('projects')
      .insert([
        {
          name: name.trim(),
          description: description?.trim() || null,
        }
      ])
      .select()
      .single();
    
    if (error) {
      return { error: error.message };
    }
    
    revalidatePath('/');
    return { success: true, project: data };
  } catch (error) {
    return { error: 'Failed to create project' };
  }
}

export async function updateProject(formData: FormData) {
  const supabase = await createClient();
  
  const projectId = formData.get('projectId') as string;
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  
  if (!projectId || !name || name.trim() === '') {
    return { error: 'Project ID and name are required' };
  }
  
  try {
    const { data, error } = await supabase
      .from('projects')
      .update({
        name: name.trim(),
        description: description?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId)
      .select()
      .single();
    
    if (error) {
      return { error: error.message };
    }
    
    revalidatePath(`/project/${projectId}`);
    return { success: true, project: data };
  } catch (error) {
    return { error: 'Failed to update project' };
  }
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    return redirect('/login?message=Could not authenticate user');
  }
  return redirect('/');
}

export async function signup(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });
  if (error) {
    return redirect('/login?message=Could not authenticate user');
  }
  return redirect('/login?message=Check email to continue sign in process');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return redirect('/login');
}
