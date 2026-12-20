import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginUser } from '../services/api'

function Login({ onLogin }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    async function handleSubmit(e) {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
        const data = await loginUser(email, password)

        onLogin(data)
        navigate('/dashboard')
    } catch (err) {
        setError(err.message)
    } finally {
        setLoading(false)
    }
    }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">

        <h1 className="text-3xl font-bold text-center">
          ExpenseFlow
        </h1>

        <p className="text-gray-500 text-center mt-2">
          Login to your account
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">

          <div>
            <label className="block mb-1 font-medium">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full border rounded-lg p-3"
            />
          </div>

            {error && (
            <p className="text-red-600 text-sm">
                {error}
            </p>
            )}

            <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Logging in...' : 'Login'}
            </button>

        </form>

        <p className="text-center text-gray-500 mt-6">
        Don't have an account?{' '}
        <button
            onClick={() => navigate('/register')}
            className="text-blue-600 font-semibold">
            Register
        </button>
        </p>

      </div>
    </div>
  )
}

export default Login
