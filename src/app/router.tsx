import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/app/layout/AppLayout'
import { ProtectedRoute } from '@/app/router/ProtectedRoute'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { ChatPage } from '@/features/chat/pages/ChatPage'
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage'
import { TasksPage } from '@/features/tasks/pages/TasksPage'
import { PeoplePage } from '@/features/people/pages/PeoplePage'
import { KnowledgePage } from '@/features/knowledge/pages/KnowledgePage'
import { FounderContextPage } from '@/features/founder-context/pages/FounderContextPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/chat" replace /> },
          { path: 'chat', element: <ChatPage /> },
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'tasks', element: <TasksPage /> },
          { path: 'people', element: <PeoplePage /> },
          { path: 'knowledge', element: <KnowledgePage /> },
          { path: 'founder-context', element: <FounderContextPage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
])
