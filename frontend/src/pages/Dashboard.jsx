import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {CartesianGrid,Cell,Legend,Line,LineChart,Pie,PieChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts'
import { formatCurrency } from '../utils/currency'
import {downloadMonthlyReport,getDashboardSummary,getCategoryExpenses,getMonthlyTrend,getRecentTransactions} from '../services/api'

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

const SLICE_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17']
const GRID_COLOR = 'currentColor'
const OTHER_COLOR = '#9ca3af'
const TICK_COLOR = 'currentColor'
const COMPACT = new Intl.NumberFormat('en-IN', { notation: 'compact' })

function Dashboard({ token }) {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())

  const [summary, setSummary] = useState(null)
  const [recent, setRecent] = useState([])
  const [categoryExpenses, setCategoryExpenses] = useState([])
  const [trend, setTrend] = useState([])

  const [error, setError] = useState('')
  const [reportError, setReportError] = useState('')
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        setError('')
        const [dashData, recentData, categoryData] = await Promise.all([
          getDashboardSummary(token, month, year),
          getRecentTransactions(token),
          getCategoryExpenses(token, month, year)
        ])
        setSummary(dashData)
        setRecent(recentData)
        setCategoryExpenses(categoryData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [token, month, year])

  useEffect(() => {
    ;(async () => {
      try {
        setTrend(await getMonthlyTrend(token, year))
      } catch {
        setTrend([])
      }
    })()
  }, [token, year])

  async function handleDownload() {
    setDownloading(true)
    setReportError('')
    try {
      await downloadMonthlyReport(token, month, year)
    } catch (err) {
      setReportError(err.message)
    } finally {
      setDownloading(false)
    }
  }

  let pieData = []
  if (categoryExpenses.length > 0) {
    const sorted = [...categoryExpenses].sort(
      (a, b) => Number(b.totalAmount) - Number(a.totalAmount)
    )

    const top = sorted.slice(0, 6).map((c, i) => ({
      name: c.categoryName,
      value: Number(c.totalAmount),
      fill: SLICE_COLORS[i]
    }))
    pieData = top

    const rest = sorted.slice(6)
    if (rest.length > 0) {
      let otherTotal = 0
      for (const c of rest) {
        otherTotal = otherTotal + Number(c.totalAmount)
      }
      pieData.push({
        name: 'Other',
        value: otherTotal,
        fill: OTHER_COLOR
      })
    }
  }

  let pieTotal = 0
  for (const slice of pieData) {
    pieTotal = pieTotal + slice.value
  }

  const trendData = trend.map((point) => ({
    label: point.label,
    income: Number(point.income),
    expense: Number(point.expense)
  }))

  const years = []
  for (const y of [year - 2, year - 1, year, year + 1]) {
    if (y >= 2020 && y <= 2100 && !years.includes(y)) {
      years.push(y)
    }
  }

  const topCategory = pieData[0]

  let savingsRate = '—'
  const totalIncome = Number(summary?.totalIncome)
  if (totalIncome > 0) {
    const balance = Number(summary?.balance ?? 0)
    savingsRate = `${Math.round((balance / totalIncome) * 100)}%`
  }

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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Your spending for {MONTH_NAMES[month - 1]} {year}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="border border-gray-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {MONTH_NAMES.map((name, i) => (
                <option key={name} value={i + 1}>{name}</option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="border border-gray-300 rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium disabled:opacity-50"
            >
              {downloading ? 'Downloading...' : 'Download Report'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        {reportError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {reportError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Income</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {formatCurrency(summary?.totalIncome ?? 0)}
            </h2>
            <p className="text-xs text-gray-400 mt-1">{MONTH_NAMES[month - 1]} {year}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Total Expenses</p>
            <h2 className="text-3xl font-bold text-red-600 mt-2">
              {formatCurrency(summary?.totalExpense ?? 0)}
            </h2>
            <p className="text-xs text-gray-400 mt-1">{MONTH_NAMES[month - 1]} {year}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Balance</p>
            <h2 className={`text-3xl font-bold mt-2 ${Number(summary?.balance ?? 0) < 0 ? 'text-red-600' : 'text-gray-900'}`}>
              {formatCurrency(summary?.balance ?? 0)}
            </h2>
            <p className="text-xs text-gray-400 mt-1">Income minus expenses</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Spending by Category
            </h2>
            {pieData.length === 0 ? (
              <div className="h-[280px] flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p>No expenses recorded for {MONTH_NAMES[month - 1]} {year}.</p>
                  <Link to="/transactions" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    Add a transaction
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="relative h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="55%"
                        outerRadius="80%"
                        paddingAngle={2}
                        stroke="#ffffff"
                        strokeWidth={2}
                        isAnimationActive={false}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xs text-gray-500">Total</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {formatCurrency(pieTotal)}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {pieData.map((slice) => (
                    <li key={slice.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-gray-700">
                        <span
                          className="inline-block w-3 h-3 rounded-sm"
                          style={{ backgroundColor: slice.fill }}
                        />
                        {slice.name}
                      </span>
                      <span className="text-gray-900 font-medium tabular-nums">
                        {formatCurrency(slice.value)}
                        <span className="text-gray-400 ml-2">
                          {pieTotal ? Math.round((slice.value / pieTotal) * 100) : 0}%
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Monthly Income vs Expenses {year}
            </h2>
            {trendData.length === 0 ? (
              <div className="h-[280px] flex items-center justify-center text-gray-500">
                <p>No data available for {year}.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trendData} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
                  <CartesianGrid stroke={GRID_COLOR} strokeOpacity={0.2} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickFormatter={(label) => label.slice(0, 3)}
                    interval={0}
                    tick={{ fontSize: 11, fill: TICK_COLOR }}
                    axisLine={{ stroke: '#c2c2c2' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(value) => COMPACT.format(value)}
                    tick={{ fontSize: 11, fill: TICK_COLOR }}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                  />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Line
                    dataKey="income"
                    name="Income"
                    stroke="#257de0"
                    strokeWidth={2}
                    dot={{ r: 4, strokeWidth: 0, fill: '#257de0' }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  />
                  <Line
                    dataKey="expense"
                    name="Expenses"
                    stroke="#ec4647"
                    strokeWidth={2}
                    dot={{ r: 4, strokeWidth: 0, fill: '#ec4647' }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Transactions</h2>
            {recent.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent transactions.</p>
            ) : (
              <div className="space-y-4">
                {recent.map((t) => (
                  <div key={t.id} className="flex justify-between items-center border-b pb-3 last:border-0">
                    <div>
                      <Link
                        to={`/transactions/${t.id}`}
                        className="font-semibold text-gray-900 hover:text-blue-600"
                      >
                        {t.title}
                      </Link>
                      <p className="text-sm text-gray-500">
                        {t.category} &middot; {t.date}
                      </p>
                    </div>
                    <p className={`font-bold ${
                      t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(t.amount)}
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
                <span className="font-bold text-gray-900 tabular-nums">
                  {summary?.transactionCount ?? 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Top Category</span>
                <span className="font-bold text-gray-900">
                  {topCategory ? topCategory.name : '—'}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Savings Rate</span>
                <span className="font-bold text-gray-900">
                  {savingsRate}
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
