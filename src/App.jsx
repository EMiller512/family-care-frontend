import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import CaregiverDashboard from './components/CaregiverDashboard'
import ParentInterface from './components/ParentInterface'
import AuthLogin from './components/AuthLogin'
import LoginScreen from './components/LoginScreen'
import AppleWatchDemo from './components/AppleWatchDemo'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [simulationMode, setSimulationMode] = useState(false) // Toggle for simulation
  const [showAppleWatchDemo, setShowAppleWatchDemo] = useState(false)

  // Mock authentication - in real app this would be proper auth
  const handleLogin = (userType, name) => {
    if (userType === 'apple-watch-demo') {
      setShowAppleWatchDemo(true)
      setUser({ 
        type: 'apple-watch', 
        name: 'Apple Watch User',
        user_id: '4' // Apple Watch data user ID (corrected data)
      })
      return
    }
    
    if (userType === 'caregiver') {
      setUser({ 
        type: userType, 
        name,
        user_id: '1',
        monitored_user_id: '2' // Parent being monitored (Apple Watch data user)
      })
    } else if (userType === 'parent') {
      setUser({ 
        type: userType, 
        name,
        user_id: '2' // Parent user (Apple Watch data user)
      })
    }
  }

  const handleViewSwitch = () => {
    if (user.type === 'caregiver') {
      setUser({ 
        type: 'parent', 
        name: 'Parent User',
        user_id: '2' // Parent user (Apple Watch data user)
      })
    } else if (user.type === 'parent') {
      setUser({ 
        type: 'caregiver', 
        name: 'Family Caregiver',
        user_id: '1',
        monitored_user_id: '2' // Parent being monitored (Apple Watch data user)
      })
    }
  }

  const handleBackToRoleSelection = () => {
    setUser(null)
    setShowAppleWatchDemo(false)
    // Keep isAuthenticated true so user stays logged in
  }

  const handleLogout = () => {
    setUser(null)
    setShowAppleWatchDemo(false)
    setIsAuthenticated(false)
  }

  // First check authentication
  if (!isAuthenticated) {
    return <AuthLogin onAuthenticate={setIsAuthenticated} />
  }

  // Then show role selection
  if (!user) {
    return <LoginScreen onLogin={handleLogin} onLogout={handleLogout} />
  }

  if (showAppleWatchDemo) {
    return <AppleWatchDemo user={user} onBack={handleBackToRoleSelection} />
  }

  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Routes>
          <Route 
            path="/caregiver" 
            element={
              user.type === 'caregiver' ? 
                <CaregiverDashboard 
                  user={user} 
                  onBack={handleBackToRoleSelection}
                  onViewSwitch={handleViewSwitch}
                  simulationMode={simulationMode}
                  onToggleSimulation={() => setSimulationMode(!simulationMode)}
                /> : 
                <Navigate to="/parent" />
            } 
          />
          <Route 
            path="/parent" 
            element={
              user.type === 'parent' ? 
                <ParentInterface 
                  user={user} 
                  onBack={handleBackToRoleSelection}
                  onViewSwitch={handleViewSwitch}
                  simulationMode={simulationMode}
                /> : 
                <Navigate to="/caregiver" />
            } 
          />
          <Route 
            path="/" 
            element={
              <Navigate to={user.type === 'caregiver' ? '/caregiver' : '/parent'} />
            } 
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App

