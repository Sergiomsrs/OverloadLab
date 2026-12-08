import { createBrowserRouter, Navigate } from 'react-router'
import { Layout } from './Layout'
import { FlowLayout } from './FlowLayout'
import { HomePage } from '../pages/HomePage'
import { TestPage } from '../pages/TestPage'
import { TodayPage } from '../pages/TodayPage'
import { ResultPage } from '../pages/ResultPage'
import { HistoryPage } from '../pages/HistoryPage'

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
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
  { path: '*', element: <Navigate to="/" replace /> },
])
