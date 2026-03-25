import React, { useState } from 'react'
import styles from './DocumentSidebar.module.css'
import type { DocumentInfo } from '../types/api'

interface DocumentSidebarProps {
  documents: DocumentInfo[]
  loading: boolean
  error: string | null
  onUpload: (file: File) => void
  onIndex: () => void
  uploading: boolean
  indexing: boolean
  totalDocuments: number
}

export const DocumentSidebar: React.FC<DocumentSidebarProps> = ({
  documents,
  loading,
  error,
  onUpload,
  onIndex,
  uploading,
  indexing,
  totalDocuments,
}) => {
  const [expanded, setExpanded] = useState(true)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUpload(file)
      e.target.value = ''
    }
  }

  return (
    <aside className={`${styles.sidebar} ${expanded ? styles.expanded : styles.collapsed}`}>
      <button className={styles.toggleBtn} onClick={() => setExpanded(!expanded)}>
        {expanded ? '◀' : '▶'}
      </button>

      {expanded && (
        <>
          <div className={styles.header}>
            <h2>📚 Documents</h2>
            <span className={styles.count}>{totalDocuments}</span>
          </div>

          <div className={styles.upload}>
            <label className={styles.uploadBtn}>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                disabled={uploading}
                aria-label="Upload PDF"
              />
              {uploading ? '⏳ Uploading...' : '+ Upload PDF'}
            </label>

            {totalDocuments > 0 && (
              <button
                onClick={onIndex}
                disabled={indexing}
                className={styles.indexBtn}
                aria-label="Index documents"
              >
                {indexing ? '🔄 Indexing...' : '🔍 Index'}
              </button>
            )}
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.documentsList}>
            {loading ? (
              <div className={styles.loading}>Loading...</div>
            ) : documents.length === 0 ? (
              <div className={styles.empty}>No documents yet</div>
            ) : (
              documents.map((doc) => (
                <div key={doc.doc_id} className={styles.documentItem}>
                  <div className={styles.itemHeader}>
                    <span className={styles.fileName}>📄 {doc.filename}</span>
                  </div>
                  <div className={styles.itemMeta}>
                    <span>{doc.total_pages} pages</span>
                    <span>{doc.total_chunks} chunks</span>
                  </div>
                  <div className={styles.itemDate}>
                    {new Date(doc.ingested_at).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </aside>
  )
}
