import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerUser } from '../services/api'

function Register({ onRegister }) {
  const [name, setName] = useState('')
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
      const data = await registerUser(name, email, password)
      onRegister(data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 dark:bg-gray-900">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md dark:bg-gray-800">

        <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-gray-100">
          ExpenseFlow
        </h1>

        <p className="text-gray-500 text-center mt-2 dark:text-gray-400">
          Create your account
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">

          <div>
            <label className="block mb-1 font-medium text-gray-700 dark:text-gray-200">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
              className="w-full border rounded-lg p-3 bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-600"/>
          </div>

          <div>
            <label className="block mb-1 font-medium text-gray-700 dark:text-gray-200">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full border rounded-lg p-3 bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-600"/>
          </div>

          <div>
            <label className="block mb-1 font-medium text-gray-700 dark:text-gray-200">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              minLength={8}
              required
              className="w-full border rounded-lg p-3 bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-600"/>
          </div>

          {error && (
            <p className="text-red-600 text-sm dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Creating account...' : 'Register'}
          </button>

        </form>

        <p className="text-center text-gray-500 mt-6 dark:text-gray-400">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-blue-600 font-semibold dark:text-blue-400">
            Login
          </button>
        </p>

      </div>
    </div>
  )
}

export default Register