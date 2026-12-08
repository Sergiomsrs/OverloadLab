import { createBrowserRouter, Navigate } from 'react-router'
import { Layout } from './Layout'
import { HomePage } from '../pages/HomePage'
import { TestPage } from '../pages/TestPage'
import { TodayPage } from '../pages/TodayPage'
import { ResultPage } from '../pages/ResultPage'
import { HistoryPage } from '../pages/HistoryPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'test', element: <TestPage /> },
      { path: 'hoy', element: <TodayPage /> },
      { path: 'resultado', element: <ResultPage /> },
      { path: 'historial', element: <HistoryPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
