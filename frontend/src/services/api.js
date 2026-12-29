const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '') || '/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options)

  const contentType = response.headers.get('content-type') || ''

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`

    if (contentType.includes('application/json')) {
      const error = await response.json().catch(() => null)
      if (error) {
        message = error.message || error.error || message
      }
    }

    throw new Error(message)
  }

  if (contentType.includes('application/json')) {
    return response.json()
  }

  return null
}

export async function loginUser(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email,
      password
    })
  })

  if (!data) {
    throw new Error('Expected JSON from the API. Check VITE_API_URL.')
  }

  return data
}

export async function registerUser(name, email, password) {
  const data = await request('/auth/register', {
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

  if (!data) {
    throw new Error('Expected JSON from the API. Check VITE_API_URL.')
  }

  return data
}

export async function getDashboardSummary(token, month, year) {
  return request(`/dashboard/summary?month=${month}&year=${year}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function getCategoryExpenses(token, month, year) {
  return request(`/dashboard/category-expenses?month=${month}&year=${year}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function getRecentTransactions(token) {
  return request('/dashboard/recent-transactions', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function getMonthlyTrend(token, year) {
  return request(`/dashboard/trend?year=${year}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function downloadMonthlyReport(token, month, year) {
  const response = await fetch(
    `${API_URL}/dashboard/report?month=${month}&year=${year}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

  if (!response.ok) {
    throw new Error(`Report download failed with status ${response.status}`)
  }

  const blob = await response.blob()

  const url = URL.createObjectURL(blob)

  const fileName = `expenseflow-report-${year}-${String(month).padStart(2, '0')}.csv`

  const link = document.createElement('a')
  link.href = url
  link.download = fileName

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

export async function getTransaction(token, id) {
  return request(`/transactions/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function getCategories(token) {
  return request('/categories', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function createCategory(token, category) {
  return request('/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(category)
  })
}

export async function updateCategory(token, id, category) {
  return request(`/categories/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(category)
  })
}

export async function deleteCategory(token, id) {
  await request(`/categories/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function getBudgets(token) {
  return request('/budgets', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function createBudget(token, budget) {
  return request('/budgets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(budget)
  })
}

export async function updateBudget(token, id, budget) {
  return request(`/budgets/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(budget)
  })
}

export async function deleteBudget(token, id) {
  await request(`/budgets/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function getBudgetProgress(token) {
  return request('/budgets/progress', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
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

  return request(`/transactions?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function addTransaction(token, transaction) {
  return request('/transactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(transaction)
  })
}

export async function updateTransaction(token, id, transaction) {
  return request(`/transactions/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(transaction)
  })
}

export async function deleteTransaction(token, id) {
  await request(`/transactions/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function getGmailStatus(token) {
  return request('/gmail/status', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function connectGmail(token) {
  return request('/gmail/connect', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function syncGmail(token) {
  return request('/gmail/sync', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function disconnectGmail(token) {
  return request('/gmail/disconnect', {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

export async function resetGmailImports(token) {
  return request('/gmail/imports/reset', {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}
