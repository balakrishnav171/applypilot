import axios from 'axios'

// Axios instance with base config
const api = axios.create({
  baseURL: '/',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor: inject auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ap_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor: handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear and redirect to login
      localStorage.removeItem('ap_token')
      delete axios.defaults.headers.common['Authorization']
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (email, password) =>
    api.post('/api/auth/login', { email, password }).then((r) => r.data),

  register: (email, password) =>
    api.post('/api/auth/register', { email, password }).then((r) => r.data),

  me: () => api.get('/api/auth/me').then((r) => r.data),
}

// ── Resume ────────────────────────────────────────────────────────────────────

export const resumeApi = {
  upload: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    // Do NOT set Content-Type — let the browser generate `multipart/form-data; boundary=...`
    return api
      .post('/api/resume/upload', formData, {
        headers: { 'Content-Type': undefined },
      })
      .then((r) => r.data)
  },

  get: () => api.get('/api/resume').then((r) => r.data),
}

// ── Applications ──────────────────────────────────────────────────────────────

export const applicationsApi = {
  create: (data) => api.post('/api/applications', data).then((r) => r.data),

  list: (statusFilter = null) => {
    const params = statusFilter && statusFilter !== 'all' ? { status_filter: statusFilter } : {}
    return api.get('/api/applications', { params }).then((r) => r.data)
  },

  get: (id) => api.get(`/api/applications/${id}`).then((r) => r.data),

  updateStatus: (id, status) =>
    api.patch(`/api/applications/${id}/status`, { status }).then((r) => r.data),

  delete: (id) => api.delete(`/api/applications/${id}`).then((r) => r.data),
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export const statsApi = {
  get: () => api.get('/api/stats').then((r) => r.data),
}

// ── Jobs (curated feed) ───────────────────────────────────────────────────────

export const jobsApi = {
  list: () => api.get('/api/jobs').then((r) => r.data),
  get: (id) => api.get(`/api/jobs/${id}`).then((r) => r.data),
}

export default api
