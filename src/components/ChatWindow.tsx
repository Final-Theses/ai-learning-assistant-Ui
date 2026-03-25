import React, { useRef, useEffect } from 'react'
import styles from './ChatWindow.module.css'
import { ChatMessage } from './ChatMessage'
import type { AskResponse } from '../types/api'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  metadata?: AskResponse
}

interface ChatWindowProps {
  messages: Message[]
  loading: boolean
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, loading }) => {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className={styles.window}>
      <div className={styles.container}>
        {messages.length === 0 && !loading && (
          <div className={styles.empty}>
            <div className={styles.icon}>🎓</div>
            <h2>AI Learning Assistant</h2>
            <p>Ask questions about your uploaded documents</p>
            <div className={styles.tips}>
              <p>💡 Tips:</p>
              <ul>
                <li>Upload course materials or research papers</li>
                <li>Ask specific questions for better answers</li>
                <li>Use natural language - no special syntax needed</li>
              </ul>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role}
            content={message.content}
            timestamp={message.timestamp}
            metadata={
              message.metadata
                ? {
                    confidence: message.metadata.confidence,
                    sources: message.metadata.sources,
                    graphUsed: message.metadata.graph_used,
                    retrievalTime: message.metadata.retrieval_time_ms,
                    generationTime: message.metadata.generation_time_ms,
                  }
                : undefined
            }
          />
        ))}

        {loading && (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Thinking...</p>
          </div>
        )}

        <div ref={endRef} />
      </div>
    </div>
  )
}
