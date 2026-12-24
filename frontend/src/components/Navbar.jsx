import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Navbar({ user, onLogout }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e) {
    e.preventDefault()
    const keyword = query.trim()
    if (keyword) {
      navigate(`/transactions?keyword=${encodeURIComponent(keyword)}`)
    } else {
      navigate('/transactions')
    }
    setQuery('')
  }

  return (
    <nav className="bg-white shadow border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-blue-600">ExpenseFlow</span>
          </div>

          <div className="hidden md:flex gap-6 items-center">
            <Link
              to="/dashboard"
              className="px-3 py-2 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              Dashboard
            </Link>
            <Link
              to="/transactions"
              className="px-3 py-2 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              Transactions
            </Link>
            <Link
              to="/categories"
              className="px-3 py-2 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              Categories
            </Link>
            <Link
              to="/budgets"
              className="px-3 py-2 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              Budgets
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} role="search" className="relative hidden sm:block">
              <input
                type="search"
                placeholder="Search transactions..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="border border-gray-300 rounded-lg pl-3 pr-3 py-1.5 text-sm w-44 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </form>
            <span className="text-sm text-gray-600 hidden sm:block">
              {user?.name}
            </span>
            <button
              onClick={onLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
