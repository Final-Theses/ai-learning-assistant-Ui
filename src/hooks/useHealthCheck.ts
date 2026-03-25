import { useState, useEffect } from 'react'
import apiService from '../services/apiService'
import type { HealthResponse } from '../types/api'

interface UseHealthCheckReturn {
  isConnected: boolean
  loading: boolean
  error: string | null
  version: string | null
  retry: () => Promise<void>
}

export const useHealthCheck = (): UseHealthCheckReturn => {
  const [isConnected, setIsConnected] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState<string | null>(null)

  const checkConnection = async () => {
    setLoading(true)
    setError(null)

    try {
      const health = await apiService.getHealth()
      setIsConnected(true)
      setVersion(health.version)
    } catch (err: any) {
      setIsConnected(false)
      setError(err.message || 'Backend not accessible')
      setVersion(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkConnection()
  }, [])

  return { isConnected, loading, error, version, retry: checkConnection }
}
