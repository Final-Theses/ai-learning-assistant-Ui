import { useState, useCallback, useEffect } from 'react'
import apiService from '../services/apiService'
import type { DocumentInfo } from '../types/api'

interface UseDocumentsReturn {
  documents: DocumentInfo[]
  totalDocuments: number
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  upload: (file: File) => Promise<void>
  indexDocs: () => Promise<void>
  uploading: boolean
  indexing: boolean
}

export const useDocuments = (): UseDocumentsReturn => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([])
  const [totalDocuments, setTotalDocuments] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [indexing, setIndexing] = useState(false)

  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await apiService.getDocuments()
      setDocuments(response.documents)
      setTotalDocuments(response.total_documents)
    } catch (err: any) {
      setError(err.message || 'Failed to load documents')
    } finally {
      setLoading(false)
    }
  }, [])

  const upload = useCallback(
    async (file: File) => {
      setUploading(true)
      try {
        await apiService.uploadDocument(file)
        await refetch()
      } catch (err: any) {
        setError(err.message || 'Upload failed')
        throw err
      } finally {
        setUploading(false)
      }
    },
    [refetch]
  )

  const indexDocs = useCallback(async () => {
    setIndexing(true)
    try {
      await apiService.indexDocuments()
      await refetch()
    } catch (err: any) {
      setError(err.message || 'Indexing failed')
      throw err
    } finally {
      setIndexing(false)
    }
  }, [refetch])

  useEffect(() => {
    refetch()
  }, [refetch])

  return {
    documents,
    totalDocuments,
    loading,
    error,
    refetch,
    upload,
    indexDocs,
    uploading,
    indexing,
  }
}
