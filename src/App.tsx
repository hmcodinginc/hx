import { RouterProvider } from 'react-router-dom'
import {
  AuthProvider,
  FounderContextProvider,
  OllamaProvider,
  WorkspaceProvider,
} from '@/app/providers'
import { router } from '@/app/router'

export function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <FounderContextProvider>
          <OllamaProvider>
            <RouterProvider router={router} />
          </OllamaProvider>
        </FounderContextProvider>
      </WorkspaceProvider>
    </AuthProvider>
  )
}
