import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import TransactionForm from '../components/TransactionForm'
import { formatCurrency } from '../utils/currency'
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
  const [pageSize, setPageSize] = useState(10)

  const [selectedIds, setSelectedIds] = useState([])

  const [searchParams, setSearchParams] = useSearchParams()
  const [searchKeyword, setSearchKeyword] = useState(() => searchParams.get('keyword') || '')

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
      const size = filters.pageSize !== undefined ? filters.pageSize : pageSize
      const type = filters.type !== undefined ? filters.type : filterType
      const categoryId = filters.categoryId !== undefined ? filters.categoryId : filterCategory
      const from = filters.startDate !== undefined ? filters.startDate : startDate
      const to = filters.endDate !== undefined ? filters.endDate : endDate

      try {
        const data = await getTransactions(
          token,
          page,
          size,
          keyword,
          type,
          categoryId,
          from,
          to
        )
        setAllTransactions(data.content)
        setCurrentPage(data.page.number)
        setTotalPages(data.page.totalPages)
        setSelectedIds([])
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    },
    [token, searchKeyword, filterType, filterCategory, startDate, endDate, pageSize]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      ;(async () => {
        await loadCategories()
        await loadTransactions()
      })()
    }, 300)
    return () => clearTimeout(timer)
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

  function escapeCell(value) {
    const text = value === null || value === undefined ? '' : String(value)
    const escaped = text.replace(/"/g, '""')
    return `"${escaped}"`
  }

  function exportCSV() {
    const filtered = []
    for (const t of allTransactions) {
      const matchesType = !filterType || t.type === filterType
      const matchesCategory = !filterCategory || String(t.categoryId) === String(filterCategory)
      const matchesStart = !startDate || t.date >= startDate
      const matchesEnd = !endDate || t.date <= endDate
      if (matchesType && matchesCategory && matchesStart && matchesEnd) {
        filtered.push(t)
      }
    }

    const headers = ['ID', 'Title', 'Type', 'Category', 'Amount', 'Currency', 'Date']
    const lines = [headers.map(escapeCell).join(',')]
    for (const t of filtered) {
      const row = [
        t.id,
        t.title,
        t.type,
        t.category,
        t.amount,
        t.currency || 'INR',
        t.date
      ]
      lines.push(row.map(escapeCell).join(','))
    }
    const csv = lines.join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', 'transactions.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  async function bulkDelete() {
    if (selectedIds.length === 0) return
    if (!window.confirm(`Delete ${selectedIds.length} selected transactions?`)) return

    setLoading(true)
    try {
      await Promise.all(selectedIds.map((id) => deleteTransaction(token, id)))
      setSelectedIds([])
      loadTransactions()
    } catch (err) {
      setError(`Bulk delete failed: ${err.message}`)
      setLoading(false)
      loadTransactions()
    }
  }

  function toggleSelectAll(checked) {
    if (checked) {
      const ids = []
      for (const t of allTransactions) {
        ids.push(t.id)
      }
      setSelectedIds(ids)
    } else {
      setSelectedIds([])
    }
  }

  function toggleSelectOne(id, checked) {
    if (checked) {
      setSelectedIds([...selectedIds, id])
    } else {
      setSelectedIds(selectedIds.filter((x) => x !== id))
    }
  }

  function clearFilters() {
    setSearchKeyword('')
    setFilterType('')
    setFilterCategory('')
    setStartDate('')
    setEndDate('')
    if (searchParams.get('keyword')) {
      const params = new URLSearchParams(searchParams)
      params.delete('keyword')
      setSearchParams(params, { replace: true })
    }
    loadTransactions(0, '', { type: '', categoryId: '', startDate: '', endDate: '' })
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
            <div className="flex items-center gap-2">
              <label className="block text-xs text-gray-600 mb-0">Page size</label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="w-auto border border-gray-300 rounded-lg p-2 pl-1 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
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
              onClick={clearFilters}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Clear
            </button>
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => exportCSV()}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition text-sm"
              >
                Export CSV
              </button>
              {selectedIds.length > 0 && (
                <>
                  <button
                    onClick={() => bulkDelete()}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm"
                  >
                    Delete {selectedIds.length}
                  </button>
                </>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : allTransactions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No transactions found.</p>
          ) : (
            <div className="space-y-0">
              <div className="flex items-center border-b py-2 text-xs text-gray-500">
                <label className="flex items-center gap-2 pr-4">
                  <input
                    type="checkbox"
                    checked={allTransactions.length > 0 && selectedIds.length === allTransactions.length}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  Select all
                </label>
              </div>

              {allTransactions.map((t) => (
                <div key={t.id} className="flex justify-between items-center border-b py-4 last:border-0">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(t.id)}
                      onChange={(e) => toggleSelectOne(t.id, e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <div>
                      <Link
                        to={`/transactions/${t.id}`}
                        className="font-semibold text-gray-900 hover:text-blue-600"
                      >
                        {t.title}
                      </Link>
                      <p className="text-sm text-gray-500">
                        {t.category} &middot; {t.date}
                        {t.currency && t.currency !== 'INR' && (
                          <span className="ml-2 text-xs text-gray-400">{t.currency}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className={`font-bold ${
                      t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(t.amount, t.currency)}
                    </p>
                    <Link
                      to={`/transactions/${t.id}`}
                      className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                    >
                      View
                    </Link>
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
