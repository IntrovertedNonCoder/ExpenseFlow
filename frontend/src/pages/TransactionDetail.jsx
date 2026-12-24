import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatCurrency } from '../utils/currency'
import { getTransaction } from '../services/api'

function TransactionDetail({ token }) {
  const { id } = useParams()

  const [transaction, setTransaction] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        setError('')
        setTransaction(await getTransaction(token, id))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [token, id])

  function formatDate(dateString) {
    const date = new Date(`${dateString}T00:00:00`)
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const currency = transaction?.currency || 'INR'
  const isIncome = transaction?.type === 'INCOME'

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/transactions"
          className="inline-block text-blue-600 hover:text-blue-800 text-sm font-medium mb-6"
        >
          &larr; Back to transactions
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-6">Transaction Details</h1>

        {loading && (
          <div className="bg-white rounded-xl shadow border border-gray-100 p-6 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {transaction && !loading && (
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{transaction.title}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  {formatDate(transaction.date)}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isIncome ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}
              >
                {isIncome ? 'Income' : 'Expense'}
              </span>
            </div>

            <p
              className={`text-4xl font-bold mt-6 ${
                isIncome ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {formatCurrency(transaction.amount, currency)}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              <div className="p-4 bg-gray-50 rounded-lg">
                <dt className="text-xs uppercase tracking-wide text-gray-500">Category</dt>
                <dd className="text-gray-900 font-medium mt-1">{transaction.category || '—'}</dd>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <dt className="text-xs uppercase tracking-wide text-gray-500">Currency</dt>
                <dd className="text-gray-900 font-medium mt-1">{currency}</dd>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <dt className="text-xs uppercase tracking-wide text-gray-500">Date</dt>
                <dd className="text-gray-900 font-medium mt-1">{transaction.date}</dd>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <dt className="text-xs uppercase tracking-wide text-gray-500">Transaction ID</dt>
                <dd className="text-gray-900 font-medium mt-1 tabular-nums">{transaction.id}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  )
}

export default TransactionDetail
