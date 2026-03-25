import React from 'react'
import styles from './AnswerDisplay.module.css'

interface AnswerDisplayProps {
  content: string
  isError?: boolean
  isLoading?: boolean
}

export const AnswerDisplay: React.FC<AnswerDisplayProps> = ({
  content,
  isError = false,
  isLoading = false,
}) => {
  if (!content) {
    return null
  }

  return (
    <div className={`${styles.container} ${isError ? styles.error : ''}`}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          {isError ? '⚠️ Error' : isLoading ? '⏳ Processing' : '✓ Answer'}
        </h3>
      </div>
      <pre className={styles.content}>{content}</pre>
    </div>
  )
}
