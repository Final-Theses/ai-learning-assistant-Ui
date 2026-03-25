import type {
  AskRequest,
  AskResponse,
  DocumentsResponse,
  UploadResponse,
  IndexResponse,
  SearchResponse,
  HealthResponse,
} from '../types/api'
import API_CONFIG from './api.config'

class APIService {
  private baseURL: string
  private timeout: number

  constructor() {
    this.baseURL = API_CONFIG.baseURL
    this.timeout = API_CONFIG.timeout
  }

  private async fetchWithTimeout<T>(
    url: string,
    options: RequestInit = {},
    timeoutMs: number = this.timeout
  ): Promise<T> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          ...API_CONFIG.headers,
          ...(options.headers as Record<string, string>),
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          (errorData as Record<string, any>).detail ||
            `HTTP ${response.status}: ${response.statusText}`
        )
      }

      return await response.json()
    } finally {
      clearTimeout(timeoutId)
    }
  }

  async getHealth(): Promise<HealthResponse> {
    return this.fetchWithTimeout<HealthResponse>(
      `${this.baseURL}${API_CONFIG.endpoints.health}`,
      { method: 'GET' }
    )
  }

  async askQuestion(
    question: string,
    options?: { n_context?: number; few_shot?: boolean }
  ): Promise<AskResponse> {
    const payload: AskRequest = { question, ...options }

    return this.fetchWithTimeout<AskResponse>(
      `${this.baseURL}${API_CONFIG.endpoints.ask}`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )
  }

  async getDocuments(): Promise<DocumentsResponse> {
    return this.fetchWithTimeout<DocumentsResponse>(
      `${this.baseURL}${API_CONFIG.endpoints.documents}`,
      { method: 'GET' }
    )
  }

  async uploadDocument(file: File): Promise<UploadResponse> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`${this.baseURL}${API_CONFIG.endpoints.upload}`, {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(this.timeout),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        (errorData as Record<string, any>).detail ||
          `HTTP ${response.status}: ${response.statusText}`
      )
    }

    return response.json()
  }

  async indexDocuments(): Promise<IndexResponse> {
    return this.fetchWithTimeout<IndexResponse>(
      `${this.baseURL}${API_CONFIG.endpoints.index}`,
      { method: 'POST' }
    )
  }

  async searchDocuments(question: string, k: number = 5): Promise<SearchResponse> {
    return this.fetchWithTimeout<SearchResponse>(
      `${this.baseURL}${API_CONFIG.endpoints.search}`,
      {
        method: 'POST',
        body: JSON.stringify({ question, k }),
      }
    )
  }
}

export default new APIService()
