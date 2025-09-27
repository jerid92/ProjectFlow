'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function inviteMember(formData: FormData) {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Not authenticated');
  }

  const projectId = formData.get('projectId') as string;
  const email = formData.get('email') as string;
  const role = formData.get('role') as 'admin' | 'member';

  if (!projectId || !email || !role) {
    throw new Error('Missing required fields');
  }

  // Check if current user is admin for this project
  const { data: membership } = await supabase
    .from('project_members')
    .select('role')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .single();

  if (membership?.role !== 'admin') {
    throw new Error('Not authorized to invite members');
  }

  // Get the user by email
  const { data: targetUser, error: userError } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single();

  if (userError || !targetUser) {
    throw new Error('User not found with that email address');
  }

  // Check if user is already a member
  const { data: existingMember } = await supabase
    .from('project_members')
    .select('id')
    .eq('project_id', projectId)
    .eq('user_id', targetUser.id)
    .single();

  if (existingMember) {
    throw new Error('User is already a member of this project');
  }

  // Add user to project
  const { error: insertError } = await supabase
    .from('project_members')
    .insert({
      project_id: projectId,
      user_id: targetUser.id,
      role: role
    });

  if (insertError) {
    throw new Error('Failed to invite member');
  }

  revalidatePath(`/project/${projectId}`);
}

export async function removeMember(formData: FormData) {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Not authenticated');
  }

  const projectId = formData.get('projectId') as string;
  const memberId = formData.get('memberId') as string;

  if (!projectId || !memberId) {
    throw new Error('Missing required fields');
  }

  // Check if current user is admin for this project
  const { data: membership } = await supabase
    .from('project_members')
    .select('role')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .single();

  if (membership?.role !== 'admin') {
    throw new Error('Not authorized to remove members');
  }

  // Get member details to check if they're the project owner
  const { data: member } = await supabase
    .from('project_members')
    .select('user_id, role')
    .eq('id', memberId)
    .single();

  if (!member) {
    throw new Error('Member not found');
  }

  // Prevent removing the project owner (assuming the first admin is the owner)
  const { data: projectOwner } = await supabase
    .from('project_members')
    .select('user_id')
    .eq('project_id', projectId)
    .eq('role', 'admin')
    .order('created_at', { ascending: true })
    .limit(1)
    .single();

  if (projectOwner && member.user_id === projectOwner.user_id) {
    throw new Error('Cannot remove the project owner');
  }

  // Remove member
  const { error: deleteError } = await supabase
    .from('project_members')
    .delete()
    .eq('id', memberId);

  if (deleteError) {
    throw new Error('Failed to remove member');
  }

  revalidatePath(`/project/${projectId}`);
}

export async function changeMemberRole(formData: FormData) {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Not authenticated');
  }

  const projectId = formData.get('projectId') as string;
  const memberId = formData.get('memberId') as string;
  const newRole = formData.get('role') as 'admin' | 'member';

  if (!projectId || !memberId || !newRole) {
    throw new Error('Missing required fields');
  }

  // Check if current user is admin for this project
  const { data: membership } = await supabase
    .from('project_members')
    .select('role')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .single();

  if (membership?.role !== 'admin') {
    throw new Error('Not authorized to change member roles');
  }

  // Get member details to check if they're the project owner
  const { data: member } = await supabase
    .from('project_members')
    .select('user_id, role')
    .eq('id', memberId)
    .single();

  if (!member) {
    throw new Error('Member not found');
  }

  // Prevent changing the project owner's role
  const { data: projectOwner } = await supabase
    .from('project_members')
    .select('user_id')
    .eq('project_id', projectId)
    .eq('role', 'admin')
    .order('created_at', { ascending: true })
    .limit(1)
    .single();

  if (projectOwner && member.user_id === projectOwner.user_id) {
    throw new Error('Cannot change the project owner\'s role');
  }

  // Update member role
  const { error: updateError } = await supabase
    .from('project_members')
    .update({ role: newRole })
    .eq('id', memberId);

  if (updateError) {
    throw new Error('Failed to change member role');
  }

  revalidatePath(`/project/${projectId}`);
}
