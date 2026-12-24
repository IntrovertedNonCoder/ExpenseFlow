import { useState } from 'react'

function TransactionForm({ onAddTransaction, categories, initialData, onCancel }) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [amount, setAmount] = useState(initialData?.amount?.toString() || '')
  const [categoryId, setCategoryId] = useState(initialData?.categoryId?.toString() || '')
  const [type, setType] = useState(initialData?.type || 'EXPENSE')
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0])
  const [currency, setCurrency] = useState(initialData?.currency || 'INR')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const currencyOptions = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AED', 'CAD', 'AUD', 'SGD']

  async function handleSubmit(e) {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const data = {
        title,
        amount: Number(amount),
        categoryId: Number(categoryId),
        type,
        date,
        currency
      }

      if (initialData) {
        await onAddTransaction(initialData.id, data)
      } else {
        await onAddTransaction(data)
      }

      setTitle('')
      setAmount('')
      setCategoryId('')
      setType('EXPENSE')
      setDate(new Date().toISOString().split('T')[0])
      setCurrency('INR')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const heading = loading
    ? (initialData ? 'Updating...' : 'Adding...')
    : (initialData ? 'Update Transaction' : 'Add Transaction')

  return (
    <div className="bg-white p-6 rounded-xl shadow mt-8">
      <h2 className="text-xl font-bold mb-4">{heading}</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Transaction title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full border rounded-lg p-3"
        />

        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0.01"
              step="0.01"
              required
              className="w-full border rounded-lg p-3"
            />
          </div>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="border rounded-lg p-3 bg-white"
          >
            {currencyOptions.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </div>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          className="w-full border rounded-lg p-3"
        >
          <option value="">Select Category</option>

          {categories
            .filter((category) => category.type === type)
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>

        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value)
            setCategoryId('')
          }}
          className="w-full border rounded-lg p-3"
        >
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="w-full border rounded-lg p-3"
        />

        {error && (
          <p className="text-red-600 text-sm">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {heading}
        </button>

        {initialData && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full border border-gray-300 p-3 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
        )}
      </form>
    </div>
  )
}

export default TransactionForm
