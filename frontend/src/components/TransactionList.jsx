function TransactionList({ transactions }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow mt-6">
      <h2 className="text-xl font-bold mb-4">
        Recent Transactions
      </h2>

      <div className="space-y-3">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="flex justify-between items-center border-b pb-3"
          >
            <div>
              <h3 className="font-medium">
                {transaction.title}
              </h3>

              <p className="text-sm text-gray-500">
                {transaction.category}
              </p>
            </div>

            <p className="font-semibold text-red-600">
              -₹{transaction.amount}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TransactionList