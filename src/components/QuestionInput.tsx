import React from 'react'
import styles from './QuestionInput.module.css'

interface QuestionInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isLoading: boolean
  placeholder?: string
}

export const QuestionInput: React.FC<QuestionInputProps> = ({
  value,
  onChange,
  onSubmit,
  isLoading,
  placeholder = 'What would you like to know about the course materials?',
}) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey && !isLoading) {
      e.preventDefault()
      onSubmit()
    }
  }

  const isDisabled = !value.trim() || isLoading

  return (
    <div className={styles.container}>
      <label htmlFor="question-input" className={styles.label}>
        Ask a Question
      </label>
      <textarea
        id="question-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={handleKeyPress}
        disabled={isLoading}
        placeholder={placeholder}
        rows={4}
        className={styles.textarea}
        aria-label="Question input"
      />
      <div className={styles.actions}>
        <button
          onClick={onSubmit}
          disabled={isDisabled}
          className={styles.button}
          aria-busy={isLoading}
          aria-label={isLoading ? 'Processing...' : 'Send question'}
        >
          {isLoading ? 'Processing...' : 'Ask'}
        </button>
        <span className={styles.hint}>
          Tip: Press Ctrl+Enter to submit
        </span>
      </div>
    </div>
  )
}
