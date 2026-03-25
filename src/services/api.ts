import type { AskRequest, AskResponse } from '../types'

const API_BASE_URL = '/api'

const handleApiError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message
  }
  return 'An unexpected error occurred. Please try again.'
}

export const askQuestion = async (question: string): Promise<AskResponse> => {
  try {
    if (!question.trim()) {
      throw new Error('Question cannot be empty')
    }

    const payload: AskRequest = { question }

    const response = await fetch(`${API_BASE_URL}/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.detail || `API error: ${response.status} ${response.statusText}`
      )
    }

    const data: AskResponse = await response.json()
    return data
  } catch (error) {
    return {
      answer: '',
      error: handleApiError(error),
    }
  }
}
