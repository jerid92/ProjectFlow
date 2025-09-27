'use client';

import { Project } from '@/types/database';

interface ProjectDetailsProps {
  project: Project;
}

export default function ProjectDetails({ project }: ProjectDetailsProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Project ID</label>
        <p className="mt-1 text-sm text-gray-900 font-mono bg-gray-50 px-3 py-2 rounded">
          {project.id}
        </p>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Created</label>
        <p className="mt-1 text-sm text-gray-900">
          {new Date(project.created_at).toLocaleString()}
        </p>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Last Updated</label>
        <p className="mt-1 text-sm text-gray-900">
          {new Date(project.updated_at).toLocaleString()}
        </p>
      </div>
      
      {project.description && (
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
            {project.description}
          </p>
        </div>
      )}
    </div>
  );
}
