import { useState, useCallback } from 'react'
import apiService from '../services/apiService'
import type { AskResponse } from '../types/api'

interface UseAskQuestionReturn {
  answer: string | null
  loading: boolean
  error: string | null
  response: AskResponse | null
  askQuestion: (question: string) => Promise<void>
  reset: () => void
}

export const useAskQuestion = (): UseAskQuestionReturn => {
  const [answer, setAnswer] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<AskResponse | null>(null)

  const askQuestion = useCallback(async (question: string) => {
    if (question.trim().length < 3) {
      setError('Question must be at least 3 characters')
      setAnswer(null)
      return
    }

    if (question.trim().length > 1000) {
      setError('Question must be less than 1000 characters')
      setAnswer(null)
      return
    }

    setLoading(true)
    setError(null)
    setAnswer(null)

    try {
      const result = await apiService.askQuestion(question)
      setAnswer(result.answer)
      setResponse(result)
    } catch (err: any) {
      const errorMessage = err.message || 'An error occurred'
      setError(errorMessage)
      setAnswer(null)
      setResponse(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setAnswer(null)
    setLoading(false)
    setError(null)
    setResponse(null)
  }, [])

  return { answer, loading, error, response, askQuestion, reset }
}
