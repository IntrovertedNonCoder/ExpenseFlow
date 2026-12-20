import { useEffect, useState } from 'react'
import { getDashboardSummary, getRecentTransactions } from '../services/api'

function Dashboard({ token }) {
  const [dashboard, setDashboard] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const today = new Date()
  const month = today.getMonth() + 1
  const year = today.getFullYear()

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const [dashData, recentData] = await Promise.all([
          getDashboardSummary(token, month, year),
          getRecentTransactions(token)
        ])
        setDashboard(dashData)
        setTransactions(recentData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [token, month, year])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Welcome back. Here is your spending for {new Date(
                year,
                month - 1
              ).toLocaleString('default', { month: 'long' })} {year}.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Income</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              ₹{dashboard?.totalIncome ?? '0'}
            </h2>
          </div>
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Expenses</p>
            <h2 className="text-3xl font-bold text-red-600 mt-2">
              ₹{dashboard?.totalExpense ?? '0'}
            </h2>
          </div>
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Balance</p>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              ₹{dashboard?.balance ?? '0'}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Transactions</h2>
            {transactions.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent transactions.</p>
            ) : (
              <div className="space-y-4">
                {transactions.map((t) => (
                  <div key={t.id} className="flex justify-between items-center border-b pb-3 last:border-0">
                    <div>
                      <h3 className="font-semibold text-gray-900">{t.title}</h3>
                      <p className="text-sm text-gray-500">
                        {t.category} &middot; {t.date}
                      </p>
                    </div>
                    <p className={`font-bold ${
                      t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {t.type === 'INCOME' ? '+' : '-'}₹{t.amount}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Transaction Count</span>
                <span className="font-bold text-gray-900">
                  {dashboard?.transactionCount ?? 0}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard
