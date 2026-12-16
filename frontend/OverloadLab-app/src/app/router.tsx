import { createBrowserRouter, Navigate } from 'react-router'
import { Layout } from './Layout'
import { FlowLayout } from './FlowLayout'
import { RequireAuth } from './RequireAuth'
import { HomePage } from '../pages/HomePage'
import { TestPage } from '../pages/TestPage'
import { TodayPage } from '../pages/TodayPage'
import { ResultPage } from '../pages/ResultPage'
import { HistoryPage } from '../pages/HistoryPage'
import { LandingPage } from '../pages/LandingPage'
import { LoginPage } from '../pages/LoginPage'

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/inicio', element: <HomePage /> },
          { path: '/historial', element: <HistoryPage /> },
        ],
      },
      {
        element: <FlowLayout />,
        children: [
          { path: '/test', element: <TestPage /> },
          { path: '/hoy', element: <TodayPage /> },
          { path: '/resultado', element: <ResultPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
