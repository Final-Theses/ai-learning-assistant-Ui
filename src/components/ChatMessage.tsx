import React from 'react'
import styles from './ChatMessage.module.css'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  metadata?: {
    confidence?: string
    sources?: string[]
    graphUsed?: boolean
    retrievalTime?: number
    generationTime?: number
  }
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  role,
  content,
  timestamp,
  metadata,
}) => {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  return (
    <div className={`${styles.message} ${styles[role]}`}>
      <div className={styles.avatar}>
        {role === 'user' ? '👤' : '🤖'}
      </div>
      <div className={styles.content}>
        <div className={styles.text}>{content}</div>
        {metadata && role === 'assistant' && (
          <div className={styles.metadata}>
            {metadata.confidence && (
              <span className={styles.badge}>
                Confidence: {metadata.confidence}
              </span>
            )}
            {metadata.graphUsed && (
              <span className={`${styles.badge} ${styles.highlight}`}>
                Graph Analysis
              </span>
            )}
            {metadata.retrievalTime && (
              <span className={styles.badge}>
                Retrieved: {metadata.retrievalTime}ms
              </span>
            )}
            {metadata.generationTime && (
              <span className={styles.badge}>
                Generated: {metadata.generationTime}ms
              </span>
            )}
            {metadata.sources && metadata.sources.length > 0 && (
              <div className={styles.sources}>
                <strong>Sources:</strong>
                {metadata.sources.map((source, idx) => (
                  <span key={idx} className={styles.source}>
                    {source}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        <div className={styles.time}>{formatTime(timestamp)}</div>
      </div>
    </div>
  )
}
