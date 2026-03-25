import React, { useEffect } from 'react'
import { useHealthCheck, useAskQuestion, useDocuments } from '../hooks'
import { ChatWindow } from './ChatWindow'
import { ChatInput } from './ChatInput'
import { DocumentSidebar } from './DocumentSidebar'
import styles from './MainLayout.module.css'
import type { AskResponse } from '../types/api'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  metadata?: AskResponse
}

export const MainLayout: React.FC = () => {
  const healthCheck = useHealthCheck()
  const {
    answer,
    loading,
    error: askError,
    response,
    askQuestion,
    reset,
  } = useAskQuestion()

  const {
    documents,
    totalDocuments,
    loading: docsLoading,
    error: docsError,
    refetch,
    upload,
    indexDocs,
    uploading,
    indexing,
  } = useDocuments()

  const [messages, setMessages] = React.useState<Message[]>([])
  const [inputValue, setInputValue] = React.useState('')

  useEffect(() => {
    refetch()
  }, [])

  useEffect(() => {
    if (answer) {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: answer,
          timestamp: new Date(),
          metadata: response || undefined,
        },
      ])
      reset()
    }
  }, [answer, response])

  const handleSubmit = async () => {
    if (!inputValue.trim() || loading) return

    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        content: inputValue,
        timestamp: new Date(),
      },
    ])
    setInputValue('')

    await askQuestion(inputValue)
  }

  const connectionStatus = healthCheck.isConnected ? 'Connected' : 'Disconnected'
  const connectionColor = healthCheck.isConnected ? '#10b981' : '#ef4444'

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>🧠 AI Learning Assistant</h1>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.status}>
            <div
              className={styles.statusDot}
              style={{ backgroundColor: connectionColor }}
            />
            <span>{connectionStatus}</span>
            {healthCheck.version && (
              <span className={styles.version}>v{healthCheck.version}</span>
            )}
          </div>
          {!healthCheck.isConnected && healthCheck.error && (
            <button
              onClick={healthCheck.retry}
              className={styles.retryBtn}
              disabled={healthCheck.loading}
            >
              {healthCheck.loading ? '⏳ Reconnecting...' : '🔄 Retry'}
            </button>
          )}
        </div>
      </header>

      <div className={styles.container}>
        <DocumentSidebar
          documents={documents}
          loading={docsLoading}
          error={docsError}
          onUpload={async (file) => {
            await upload(file)
          }}
          onIndex={indexDocs}
          uploading={uploading}
          indexing={indexing}
          totalDocuments={totalDocuments}
        />

        <main className={styles.main}>
          <ChatWindow messages={messages} loading={loading} />

          {askError && <div className={styles.errorBanner}>{askError}</div>}

          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSubmit}
            disabled={loading || !healthCheck.isConnected}
            placeholder={
              healthCheck.isConnected
                ? 'Ask a question about your documents...'
                : 'Connect to backend to start chatting'
            }
          />
        </main>
      </div>
    </div>
  )
}
