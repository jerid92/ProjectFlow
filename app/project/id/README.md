# Project Details Dynamic Route

This directory contains a complete dynamic route implementation for displaying project details and managing tasks.

## Files Structure

```
app/project/id/
├── dynamicPage.tsx          # Main server component page
├── components/
│   ├── ProjectDetails.tsx   # Project information display
│   ├── TaskList.tsx         # Task list with filtering and status updates
│   └── TaskForm.tsx         # Form for creating new tasks
└── README.md               # This documentation
```

## Features

### Server Component (dynamicPage.tsx)
- Fetches project details from Supabase
- Fetches all tasks for the project
- Calculates task statistics by status
- Renders the complete page layout
- Includes SEO metadata generation
- Supports static generation with `generateStaticParams`

### Client Components

#### ProjectDetails.tsx
- Displays project information in a clean card format
- Shows project ID, creation date, last updated date
- Displays project description if available

#### TaskList.tsx
- Displays all tasks for the project
- Filtering by status (All, To Do, In Progress, Done)
- Status update functionality via dropdown
- Empty state when no tasks exist
- Responsive design with hover effects

#### TaskForm.tsx
- Form for creating new tasks
- Fields: title (required), description, status, due date
- Form validation and error handling
- API integration for task creation

## API Integration

The template includes a complete API route at `/api/tasks` that handles:
- `POST` - Create new tasks
- `PUT` - Update task status

## Database Schema

The template expects the following Supabase tables:

### projects
- `id` (string, primary key)
- `name` (string)
- `description` (string, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### tasks
- `id` (string, primary key)
- `project_id` (string, foreign key)
- `title` (string)
- `description` (string, nullable)
- `status` (enum: 'todo', 'in_progress', 'done')
- `due_date` (timestamp, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

## Usage

1. The page is accessible at `/project/[id]` where `[id]` is the project ID
2. Users can view project details and all associated tasks
3. Users can create new tasks using the form
4. Users can update task status using the dropdown in each task card
5. Tasks can be filtered by status using the filter buttons

## Styling

The template uses Tailwind CSS classes for styling and includes:
- Responsive grid layout
- Card-based design
- Status color coding
- Hover effects and transitions
- Mobile-friendly design

## Error Handling

- 404 page for non-existent projects
- Form validation for required fields
- API error handling with user feedback
- Graceful fallbacks for missing data

## Performance Features

- Server-side data fetching for better SEO
- Static generation support
- Optimized database queries
- Client-side filtering for better UX
