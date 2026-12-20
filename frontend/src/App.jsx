import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Budgets from './pages/Budgets'

const STORAGE_KEY = 'expenseflow_user'

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  })

  function handleLogin(userData) {
    setUser(userData)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <BrowserRouter>
      {user ? (
        <>
          <Navbar user={user} onLogout={handleLogout} />
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/dashboard"
              element={<Dashboard token={user.token} />}
            />
            <Route
              path="/transactions"
              element={<Transactions token={user.token} />}
            />
            <Route
              path="/categories"
              element={<Categories token={user.token} />}
            />
            <Route path="/budgets" element={<Budgets token={user.token} />} />
          </Routes>
        </>
      ) : (
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/login"
            element={<Login onLogin={handleLogin} />}
          />
          <Route
            path="/register"
            element={<Register onRegister={handleLogin} />}
          />
        </Routes>
      )}
    </BrowserRouter>
  )
}

export default App
