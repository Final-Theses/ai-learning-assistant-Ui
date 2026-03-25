import React, { useState } from 'react'
import styles from './ChatInput.module.css'

interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  disabled: boolean
  placeholder?: string
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSubmit,
  disabled,
  placeholder = 'Ask a question about your documents...',
}) => {
  const [rows, setRows] = useState(1)

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
    const newRows = Math.min(Math.max(1, e.target.value.split('\n').length), 4)
    setRows(newRows)
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey && !disabled && value.trim()) {
      e.preventDefault()
      onSubmit()
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.inputWrapper}>
        <textarea
          value={value}
          onChange={handleChange}
          onKeyPress={handleKeyPress}
          disabled={disabled}
          placeholder={placeholder}
          rows={rows}
          className={styles.input}
          aria-label="Chat input"
        />
        <button
          onClick={onSubmit}
          disabled={disabled || !value.trim()}
          className={styles.button}
          aria-label={disabled ? 'Thinking...' : 'Send message'}
        >
          {disabled ? '⏳' : '→'}
        </button>
      </div>
      <div className={styles.hint}>Ctrl+Enter to send</div>
    </div>
  )
}
