'use client';

import { useState } from 'react';
import { ProjectMember } from '@/types/database';
import { inviteMember, removeMember, changeMemberRole } from '@/app/actions/members';

interface MembersProps {
  members: ProjectMember[];
  projectId: string;
}

export default function Members({ members, projectId }: MembersProps) {
  const [isInviteFormOpen, setIsInviteFormOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('projectId', projectId);
      formData.append('email', inviteEmail.trim());
      formData.append('role', inviteRole);

      await inviteMember(formData);
      setInviteEmail('');
      setInviteRole('member');
      setIsInviteFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to invite member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Are you sure you want to remove ${memberName} from this project?`)) {
      return;
    }

    try {
      const formData = new FormData();
      formData.append('projectId', projectId);
      formData.append('memberId', memberId);

      await removeMember(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove member');
    }
  };

  const handleChangeRole = async (memberId: string, newRole: 'admin' | 'member') => {
    try {
      const formData = new FormData();
      formData.append('projectId', projectId);
      formData.append('memberId', memberId);
      formData.append('role', newRole);

      await changeMemberRole(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change member role');
    }
  };

  // Get the project owner (first admin by creation date)
  const projectOwner = members
    .filter(m => m.role === 'admin')
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Project Members</h3>
          <p className="text-sm text-gray-500">{members.length} member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setIsInviteFormOpen(!isInviteFormOpen)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          + Invite Member
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-sm text-red-500 hover:text-red-700 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Invite Form */}
      {isInviteFormOpen && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-md font-medium text-gray-900 mb-4">Invite New Member</h4>
          <form onSubmit={handleInviteMember} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="user@example.com"
                required
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                id="role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as 'admin' | 'member')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isSubmitting || !inviteEmail.trim()}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? 'Inviting...' : 'Send Invitation'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsInviteFormOpen(false);
                  setInviteEmail('');
                  setError(null);
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Members List */}
      <div className="space-y-3">
        {members.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No members found for this project.</p>
          </div>
        ) : (
          members.map((member) => {
            const isProjectOwner = projectOwner && member.user_id === projectOwner.user_id;
            const displayName = member.profiles?.username || member.profiles?.email || `User ${member.user_id.slice(0, 8)}...`;
            const displayEmail = member.profiles?.email || 'No email available';

            return (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{displayName}</p>
                    <p className="text-sm text-gray-500">{displayEmail}</p>
                    <p className="text-xs text-gray-400">
                      Joined {new Date(member.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {/* Role Dropdown */}
                  <div className="flex items-center space-x-2">
                    <label htmlFor={`role-${member.id}`} className="text-sm text-gray-600">
                      Role:
                    </label>
                    <select
                      id={`role-${member.id}`}
                      value={member.role}
                      onChange={(e) => handleChangeRole(member.id, e.target.value as 'admin' | 'member')}
                      disabled={isProjectOwner}
                      className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  {/* Role Badge */}
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      member.role === 'admin'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {member.role === 'admin' ? 'Admin' : 'Member'}
                    {isProjectOwner && ' (Owner)'}
                  </span>

                  {/* Remove Button */}
                  {!isProjectOwner && (
                    <button
                      onClick={() => handleRemoveMember(member.id, displayName)}
                      className="px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                      title="Remove member"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
