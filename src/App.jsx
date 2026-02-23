import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import ActivityFormPage from './pages/ActivityFormPage'
import PasscodeChangePage from './pages/PasscodeChangePage'

function App() {
  return (
    <div className="min-h-screen flex justify-center bg-bg-light">
      <div className="relative w-full max-w-md min-h-screen flex flex-col shadow-2xl bg-surface overflow-hidden">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/create" element={<ActivityFormPage />} />
          <Route path="/admin/edit/:id" element={<ActivityFormPage />} />
          <Route path="/admin/passcode" element={<PasscodeChangePage />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
