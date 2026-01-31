const API_BASE = '/api';

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function fetchApi(endpoint, options = {}) {
  const { body, method = 'GET', headers = {}, ...rest } = options;

  const config = {
    method,
    headers: {
      ...headers,
    },
    credentials: 'include',
    ...rest,
  };

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (body instanceof FormData) {
    config.body = body;
  } else if (body) {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(
      data.error || data.message || 'Something went wrong',
      response.status,
      data
    );
  }

  return response.json();
}

// Auth
export const authApi = {
  login: (data) => fetchApi('/auth/login', { method: 'POST', body: data }),
  logout: () => fetchApi('/auth/logout', { method: 'POST' }),
  me: () => fetchApi('/auth/me'),
  setPassword: (data) => fetchApi('/auth/set-password', { method: 'POST', body: data }),
  forgotPassword: (data) => fetchApi('/auth/forgot-password', { method: 'POST', body: data }),
  resetPassword: (data) => fetchApi('/auth/reset-password', { method: 'POST', body: data }),
  changePassword: (data) => fetchApi('/auth/change-password', { method: 'PUT', body: data }),
};

// Categories
export const categoryApi = {
  getAll: () => fetchApi('/categories'),
  getAllWithSubs: () => fetchApi('/categories/all'),
  getSubcategories: (id) => fetchApi(`/categories/${id}/subcategories`),
};

// Expenses
export const expenseApi = {
  list: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/expenses?${query}`);
  },
  get: (id) => fetchApi(`/expenses/${id}`),
  create: (formData) => fetchApi('/expenses', { method: 'POST', body: formData }),
  update: (id, formData) => fetchApi(`/expenses/${id}`, { method: 'PUT', body: formData }),
  delete: (id) => fetchApi(`/expenses/${id}`, { method: 'DELETE' }),
};

// Reports
export const reportApi = {
  summary: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/reports/summary?${query}`);
  },
  byCategory: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/reports/by-category?${query}`);
  },
  byPaymentMode: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/reports/by-payment-mode?${query}`);
  },
  monthlyTrend: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/reports/monthly-trend?${query}`);
  },
  categoryDetail: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/reports/category-detail?${query}`);
  },
  itemwise: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/reports/itemwise?${query}`);
  },
  dailyTrend: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/reports/daily-trend?${query}`);
  },
};

// Users (Admin)
export const userApi = {
  list: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/users?${query}`);
  },
  invite: (data) => fetchApi('/users/invite', { method: 'POST', body: data }),
  activate: (id) => fetchApi(`/users/${id}/activate`, { method: 'PATCH' }),
  deactivate: (id) => fetchApi(`/users/${id}/deactivate`, { method: 'PATCH' }),
  resendInvite: (id) => fetchApi(`/users/${id}/resend-invite`, { method: 'PATCH' }),
};

// Admin
export const adminApi = {
  listExpenses: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/expenses?${query}`);
  },
  reportSummary: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/reports/summary?${query}`);
  },
  reportByCategory: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/reports/by-category?${query}`);
  },
  reportByPaymentMode: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/reports/by-payment-mode?${query}`);
  },
  reportMonthlyTrend: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/reports/monthly-trend?${query}`);
  },
  reportCategoryDetail: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/reports/category-detail?${query}`);
  },
  reportItemwise: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/reports/itemwise?${query}`);
  },
  reportDailyTrend: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/admin/reports/daily-trend?${query}`);
  },
  // Category management
  listCategories: () => fetchApi('/admin/categories'),
  createCategory: (data) => fetchApi('/admin/categories', { method: 'POST', body: data }),
  updateCategory: (id, data) => fetchApi(`/admin/categories/${id}`, { method: 'PUT', body: data }),
  toggleCategoryActive: (id) => fetchApi(`/admin/categories/${id}/toggle-active`, { method: 'PATCH' }),
  reorderCategories: (orderedIds) => fetchApi('/admin/categories/reorder', { method: 'PUT', body: { orderedIds } }),
  createSubcategory: (categoryId, data) => fetchApi(`/admin/categories/${categoryId}/subcategories`, { method: 'POST', body: data }),
  updateSubcategory: (id, data) => fetchApi(`/admin/subcategories/${id}`, { method: 'PUT', body: data }),
  toggleSubcategoryActive: (id) => fetchApi(`/admin/subcategories/${id}/toggle-active`, { method: 'PATCH' }),
};

// Budgets
export const budgetApi = {
  list: () => fetchApi('/budgets'),
  upsert: (data) => fetchApi('/budgets', { method: 'POST', body: data }),
  update: (id, data) => fetchApi(`/budgets/${id}`, { method: 'PUT', body: data }),
  delete: (id) => fetchApi(`/budgets/${id}`, { method: 'DELETE' }),
  status: () => fetchApi('/budgets/status'),
  check: (params) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/budgets/check?${query}`);
  },
};

export { ApiError };
export default fetchApi;
