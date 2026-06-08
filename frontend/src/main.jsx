import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import './auth/auth.css'
import App from './App.jsx'
import RoleSelection from './auth/pages/RoleSelection.jsx'
import ManagerSignup from './auth/pages/ManagerSignup.jsx'
import ManagerLogin from './auth/pages/ManagerLogin.jsx'
import ManagerDashboard from './pages/manager/ManagerDashboard.jsx'
import DispatchBoard from './pages/manager/DispatchBoard.jsx'
import DriverTracking from './pages/manager/DriverTracking.jsx'
import ManagerProfile from './pages/manager/ManagerProfile.jsx'
import DriverSignup from './auth/pages/DriverSignup.jsx'
import DriverLogin from './auth/pages/DriverLogin.jsx'
import ProtectedRoute from './components/manager/ProtectedRoute.jsx'
import DriverProtectedRoute from './components/driver/DriverProtectedRoute.jsx'

// Driver Pages
import DriverDashboard from './pages/driver/DriverDashboard.jsx'
import DriverAvailableDispatches from './pages/driver/DriverAvailableDispatches.jsx'
import DriverMyTrips from './pages/driver/DriverMyTrips.jsx'
import DriverELDLogs from './pages/driver/DriverELDLogs.jsx'
import DriverDutyLogs from './pages/driver/DriverDutyLogs.jsx'
import DriverDutyTracker from './pages/driver/DriverDutyTracker.jsx'
import DriverProfile from './pages/driver/DriverProfile.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/trip-planner" element={<App />} />
        <Route path="/auth" element={<RoleSelection />} />
        <Route path="/manager/signup" element={<ManagerSignup />} />
        <Route path="/manager/login" element={<ManagerLogin />} />
        <Route path="/manager/dashboard" element={
          <ProtectedRoute>
            <ManagerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/manager/dispatch-board" element={
          <ProtectedRoute>
            <DispatchBoard />
          </ProtectedRoute>
        } />
        <Route path="/manager/driver-tracking" element={
          <ProtectedRoute>
            <DriverTracking />
          </ProtectedRoute>
        } />
        <Route path="/manager/profile" element={
          <ProtectedRoute>
            <ManagerProfile />
          </ProtectedRoute>
        } />
        {/* Driver Routes */}
        <Route path="/driver/signup" element={<DriverSignup />} />
        <Route path="/driver/login" element={<DriverLogin />} />
        <Route path="/driver/dashboard" element={
          <DriverProtectedRoute>
            <DriverDashboard />
          </DriverProtectedRoute>
        } />
        <Route path="/driver/available-dispatches" element={
          <DriverProtectedRoute>
            <DriverAvailableDispatches />
          </DriverProtectedRoute>
        } />
        <Route path="/driver/my-trips" element={
          <DriverProtectedRoute>
            <DriverMyTrips />
          </DriverProtectedRoute>
        } />
        <Route path="/driver/eld-logs" element={
          <DriverProtectedRoute>
            <DriverELDLogs />
          </DriverProtectedRoute>
        } />
        <Route path="/driver/duty-logs" element={
          <DriverProtectedRoute>
            <DriverDutyLogs />
          </DriverProtectedRoute>
        } />
        <Route path="/driver/duty-tracker" element={
          <DriverProtectedRoute>
            <DriverDutyTracker />
          </DriverProtectedRoute>
        } />
        <Route path="/driver/profile" element={
          <DriverProtectedRoute>
            <DriverProfile />
          </DriverProtectedRoute>
        } />
        
        {/* Catch old routes and redirect */}
        <Route path="/manager/dispatch-task" element={<Navigate to="/manager/dispatch-board" replace />} />
        <Route path="/manager/live-driver-tracking" element={<Navigate to="/manager/driver-tracking" replace />} />

        {/* 404 fallback */}
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
