const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '120000'),
  headers: {
    'Content-Type': 'application/json',
  },
  endpoints: {
    health: '/health',
    ask: '/api/v1/ask',
    documents: '/api/v1/documents',
    upload: '/api/v1/upload',
    index: '/api/v1/index',
    search: '/api/v1/search',
  },
}

export default API_CONFIG
