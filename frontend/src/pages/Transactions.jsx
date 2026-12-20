import { useState, useEffect, useCallback } from 'react'
import TransactionForm from '../components/TransactionForm'
import {
  getTransactions,
  addTransaction,
  deleteTransaction,
  updateTransaction,
  getCategories
} from '../services/api'

function Transactions({ token }) {
  const [allTransactions, setAllTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const loadCategories = useCallback(async () => {
    try {
      const data = await getCategories(token)
      setCategories(data)
    } catch (err) {
      setError(err.message)
    }
  }, [token])

  const loadTransactions = useCallback(
    async (page = 0, keyword = searchKeyword, filters = {}) => {
      try {
        const data = await getTransactions(
          token,
          page,
          10,
          keyword,
          filters.type ?? filterType,
          filters.categoryId ?? filterCategory,
          filters.startDate ?? startDate,
          filters.endDate ?? endDate
        )
        setAllTransactions(data.content)
        setCurrentPage(data.page.number)
        setTotalPages(data.page.totalPages)
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    },
    [token, searchKeyword, filterType, filterCategory, startDate, endDate]
  )

  useEffect(() => {
    ;(async () => {
      await loadCategories()
      await loadTransactions()
    })()
  }, [loadCategories, loadTransactions])

  async function handleAddTransaction(transaction) {
    try {
      await addTransaction(token, transaction)
      setEditingId(null)
      loadTransactions()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleUpdateTransaction(id, transaction) {
    try {
      await updateTransaction(token, id, transaction)
      setEditingId(null)
      loadTransactions()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDeleteTransaction(id) {
    if (!window.confirm('Delete this transaction?')) return
    try {
      await deleteTransaction(token, id)
      loadTransactions()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
            <p className="text-gray-600 mt-1">Manage your income and expenses.</p>
          </div>
          <button
            onClick={() => setEditingId(null)}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
          >
            Add Transaction
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {editingId ? (
          <TransactionForm
            key={editingId}
            initialData={allTransactions.find((t) => t.id === editingId)}
            onAddTransaction={handleUpdateTransaction}
            categories={categories}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <TransactionForm
            onAddTransaction={handleAddTransaction}
            categories={categories}
          />
        )}

        <div className="bg-white p-6 rounded-xl shadow border border-gray-100 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">All Transactions</h2>

          <div className="mb-6">
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
              <option value="">All Types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3"
              />
            </div>
          </div>

          <div className="flex gap-3 mb-6">
            <button
              onClick={() =>
                loadTransactions(0, searchKeyword, {
                  type: filterType,
                  categoryId: filterCategory,
                  startDate,
                  endDate
                })
              }
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
            >
              Apply Filters
            </button>
            <button
              onClick={() => {
                setSearchKeyword('')
                setFilterType('')
                setFilterCategory('')
                setStartDate('')
                setEndDate('')
                loadTransactions(0, '', { type: '', categoryId: '', startDate: '', endDate: '' })
              }}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Clear
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : allTransactions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No transactions found.</p>
          ) : (
            <div className="space-y-0">
              {allTransactions.map((t) => (
                <div key={t.id} className="flex justify-between items-center border-b py-4 last:border-0">
                  <div>
                    <h3 className="font-semibold text-gray-900">{t.title}</h3>
                    <p className="text-sm text-gray-500">
                      {t.category} &middot; {t.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className={`font-bold ${
                      t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {t.type === 'INCOME' ? '+' : '-'}₹{t.amount}
                    </p>
                    <button
                      onClick={() => setEditingId(t.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTransaction(t.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between items-center mt-8">
            <button
              onClick={() => loadTransactions(currentPage - 1)}
              disabled={currentPage === 0}
              className="px-4 py-2 rounded-lg bg-gray-200 disabled:opacity-40 hover:bg-gray-300 transition text-sm"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage + 1} of {totalPages}
            </span>
            <button
              onClick={() => loadTransactions(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
              className="px-4 py-2 rounded-lg bg-gray-200 disabled:opacity-40 hover:bg-gray-300 transition text-sm"
            >
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Transactions
