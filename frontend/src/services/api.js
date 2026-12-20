const API_URL = import.meta.env.API_URL || '/api'

export async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email,
      password
    })
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Login failed')
  }

  return data
}

export async function getDashboardSummary(token, month, year) {
  const response = await fetch(
    `/api/dashboard/summary?month=${month}&year=${year}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard')
  }

  return await response.json()
}

export async function getCategoryExpenses(token, month, year) {
  const response = await fetch(
    `/api/dashboard/category-expenses?month=${month}&year=${year}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

  if (!response.ok) {
    throw new Error('Failed to fetch category expenses')
  }

  return await response.json()
}

export async function createCategory(token, category) {
  const response = await fetch('/api/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(category)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to create category')
  }

  return data
}

export async function updateCategory(token, id, category) {
  const response = await fetch(`/api/categories/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(category)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update category')
  }

  return data
}

export async function deleteCategory(token, id) {
  const response = await fetch(`/api/categories/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to delete category')
  }
}

export async function createBudget(token, budget) {
  const response = await fetch('/api/budgets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(budget)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to create budget')
  }

  return data
}

export async function updateBudget(token, id, budget) {
  const response = await fetch(`/api/budgets/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(budget)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update budget')
  }

  return data
}

export async function deleteBudget(token, id) {
  const response = await fetch(`/api/budgets/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to delete budget')
  }
}

export async function getBudgets(token) {
  const response = await fetch('/api/budgets', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to fetch budgets')
  }

  return await response.json()
}

export async function getBudgetProgress(token) {
  const response = await fetch('/api/budgets/progress', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to fetch budget progress')
  }

  return await response.json()
}

export async function getRecentTransactions(token) {
  const response = await fetch('/api/dashboard/recent-transactions', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to fetch recent transactions')
  }

  return await response.json()
}

export async function getTransactions(
  token,
  page = 0,
  size = 10,
  keyword = '',
  type = '',
  categoryId = '',
  startDate = '',
  endDate = ''
) {
  const params = new URLSearchParams({
    page,
    size,
    sortBy: 'date',
    direction: 'desc'
  })

  if (keyword.trim()) params.append('keyword', keyword.trim())
  if (type) params.append('type', type)
  if (categoryId) params.append('categoryId', categoryId)
  if (startDate) params.append('startDate', startDate)
  if (endDate) params.append('endDate', endDate)

  const response = await fetch(`/api/transactions?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to fetch transactions')
  }

  return await response.json()
}

export async function registerUser(name, email, password) {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name,
      email,
      password
    })
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed')
  }

  return data
}


export async function addTransaction(token, transaction) {
  const response = await fetch('/api/transactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(transaction)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to add transaction')
  }

  return data
}

export async function getCategories(token) {
  const response = await fetch('/api/categories', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to fetch categories')
  }

  return await response.json()
}

export async function deleteTransaction(token, id) {
  const response = await fetch(`/api/transactions/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to delete transaction')
  }
}

export async function updateTransaction(token, id, transaction) {
  const response = await fetch(`/api/transactions/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(transaction)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update transaction')
  }

  return data
}