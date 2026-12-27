import { useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Budgets from './pages/Budgets'
import TransactionDetail from './pages/TransactionDetail'
import Gmail from './pages/Gmail'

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
        <AuthenticatedShell user={user} onLogout={handleLogout} />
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

function AuthenticatedShell({ user, onLogout }) {
  const location = useLocation()
  return (
    <>
      <Navbar user={user} onLogout={onLogout} />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/dashboard"
          element={<Dashboard token={user.token} />}
        />
        <Route
          path="/transactions"
          element={
            <Transactions token={user.token} key={location.search} />
          }
        />
        <Route
          path="/transactions/:id"
          element={<TransactionDetail token={user.token} />}
        />
        <Route
          path="/categories"
          element={<Categories token={user.token} />}
        />
        <Route path="/budgets" element={<Budgets token={user.token} />} />
        <Route path="/gmail" element={<Gmail token={user.token} />} />
      </Routes>
    </>
  )
}

export default App
