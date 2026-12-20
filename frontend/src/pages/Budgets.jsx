import { useState, useEffect, useCallback } from 'react'
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  getCategories
} from '../services/api'

function Budgets({ token }) {
  const [budgets, setBudgets] = useState([])
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Form state
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())

  const loadBudgets = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getBudgets(token)
      setBudgets(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  const loadCategories = useCallback(async () => {
    try {
      const data = await getCategories(token)
      setCategories(data)
    } catch (err) {
      setError(err.message)
    }
  }, [token])

  useEffect(() => {
    ;(async () => {
      await loadCategories()
      await loadBudgets()
    })()
  }, [loadCategories, loadBudgets])

  async function handleSave(e) {
    e.preventDefault()
    try {
      const budget = {
        categoryId: Number(categoryId),
        amount: Number(amount),
        month,
        year
      }
      if (editingId) {
        await updateBudget(token, editingId, budget)
      } else {
        await createBudget(token, budget)
      }
      setFormOpen(false)
      setEditingId(null)
      setCategoryId('')
      setAmount('')
      setMonth(new Date().getMonth() + 1)
      setYear(new Date().getFullYear())
      await loadBudgets()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this budget?')) return
    try {
      await deleteBudget(token, id)
      await loadBudgets()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-600 mt-1">Set monthly spending limits per category.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => {
              setFormOpen(true)
              setEditingId(null)
              setCategoryId('')
              setAmount('')
              setMonth(new Date().getMonth() + 1)
              setYear(new Date().getFullYear())
            }}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
          >
            Add Budget
          </button>
        </div>

        <div className="bg-white rounded-xl shadow border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Category</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Budget</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Month</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : budgets.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    No budgets set yet.
                  </td>
                </tr>
              ) : (
                budgets.map((b) => {
                  const cat = categories.find((c) => c.id === b.categoryId)
                  return (
                    <tr key={b.id}>
                      <td className="px-6 py-4 text-gray-900">{cat ? cat.name : 'Unknown'}</td>
                      <td className="px-6 py-4 text-gray-600">₹{b.amount}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {monthName(b.month)} {b.year}
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <button
                          onClick={() => {
                            setEditingId(b.id)
                            setCategoryId(b.categoryId.toString())
                            setAmount(b.amount.toString())
                            setMonth(b.month)
                            setYear(b.year)
                            setFormOpen(true)
                          }}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(b.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {formOpen && (
          <div className="mt-8 bg-white p-6 rounded-xl shadow border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {editingId ? 'Edit Budget' : 'Add Budget'}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <input
                  type="number"
                  placeholder="Month (1-12)"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  min="1"
                  max="12"
                  required
                  className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <input
                  type="number"
                  placeholder="Year"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  required
                  className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-5 py-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

function monthName(m) {
  return [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ][m - 1] || ''
}

export default Budgets
