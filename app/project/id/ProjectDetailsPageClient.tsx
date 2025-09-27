'use client';

import { useState } from 'react';
import { Project, Task, TaskStatus, ProjectMember } from '@/types/database';
import ProjectDetails from '@/app/project/id/components/ProjectDetails';
import TaskForm from '@/app/project/id/components/TaskForm';
import ProjectEditForm from '@/app/project/id/components/ProjectEditForm';
import KanbanBoard from '@/app/project/id/components/KanbanBoard';
import TaskModal from '@/app/project/id/components/TaskModal';
import Members from '@/app/project/id/components/Members';

interface ProjectDetailsPageClientProps {
  project: Project;
  tasks: Task[];
  taskCounts: {
    todo: number;
    in_progress: number;
    done: number;
  };
  isAdmin: boolean;
  projectId: string;
  members: ProjectMember[];
}

export default function ProjectDetailsPageClient({ 
  project, 
  tasks, 
  taskCounts, 
  isAdmin, 
  projectId,
  members
}: ProjectDetailsPageClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'members'>('overview');

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Project Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
          {project.description && (
            <p className="mt-2 text-lg text-gray-600">{project.description}</p>
          )}
          <div className="mt-4 flex items-center space-x-6 text-sm text-gray-500">
            <span>Created: {new Date(project.created_at).toLocaleDateString()}</span>
            <span>Last updated: {new Date(project.updated_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              {isAdmin && (
                <button
                  onClick={() => setActiveTab('members')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'members'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Members
                </button>
              )}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' ? (
          <>
            {/* Task Statistics */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">{taskCounts.todo}</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">To Do</p>
                <p className="text-2xl font-semibold text-gray-900">{taskCounts.todo}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <span className="text-yellow-600 font-semibold">{taskCounts.in_progress}</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">In Progress</p>
                <p className="text-2xl font-semibold text-gray-900">{taskCounts.in_progress}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">{taskCounts.done}</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Done</p>
                <p className="text-2xl font-semibold text-gray-900">{taskCounts.done}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Task Management - Takes up 2/3 of the width */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Tasks</h2>
              </div>
              <div className="p-6">
                <KanbanBoard 
                  tasks={tasks} 
                  projectId={projectId}
                />
              </div>
            </div>
          </div>

          {/* Project Details and Add Task - Takes up 1/3 of the width */}
          <div className="space-y-6">
            {/* Project Details Card */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Project Details</h3>
              </div>
              <div className="p-6">
                <ProjectDetails project={project} />
              </div>
            </div>

            {/* Project Edit Form - Only for admins */}
            {isAdmin && (
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Edit Project</h3>
                </div>
                <div className="p-6">
                  <ProjectEditForm project={project} />
                </div>
              </div>
            )}

            {/* Add Task Card */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Add New Task</h3>
              </div>
              <div className="p-6">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  + Add New Task
                </button>
              </div>
            </div>
          </div>
        </div>
          </>
        ) : (
          /* Members Tab Content */
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Project Members</h2>
            </div>
            <div className="p-6">
              <Members members={members} projectId={projectId} />
            </div>
          </div>
        )}
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projectId={projectId}
      />
    </div>
  );
}
