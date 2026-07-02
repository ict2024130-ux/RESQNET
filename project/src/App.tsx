import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { Layout } from './components/Layout'
import { Dashboard } from './components/Dashboard'
import { IncidentMap } from './components/IncidentMap'
import { IncidentsFeed } from './components/IncidentsFeed'
import { ReportEmergency } from './components/ReportEmergency'
import { Resources } from './components/Resources'
import { DonorHub } from './components/DonorHub'
import { AuthPage } from './components/AuthPage'
import { AccountPage } from './components/AccountPage'
import { PrivateRoute } from './components/PrivateRoute'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="map" element={<IncidentMap />} />
            <Route path="incidents" element={<IncidentsFeed />} />
            <Route path="report" element={<ReportEmergency />} />
            <Route path="resources" element={<Resources />} />
            <Route path="donate" element={<DonorHub />} />
            <Route path="auth" element={<AuthPage />} />
            <Route path="account" element={<PrivateRoute><AccountPage /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
