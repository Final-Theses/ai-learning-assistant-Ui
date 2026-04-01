import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/apiService';
import type { DocumentInfo } from '../types/api';

interface UseDocumentsResult {
  documents: DocumentInfo[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  deleteDocument: (docId: string) => Promise<void>;
  deletingIds: Set<string>;
}

export const useDocuments = (userId?: string | null): UseDocumentsResult => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const fetchDocuments = useCallback(async () => {
    if (!userId) {
      setDocuments([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getDocuments();
      setDocuments(response.documents ?? []);
    } catch (err) {
      console.error('Failed to load documents', err);
      const message = err instanceof Error ? err.message : 'Failed to load documents';
      setError(message);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const deleteDocument = useCallback(async (docId: string) => {
    if (!docId) {
      return;
    }
    setDeletingIds((prev) => {
      const next = new Set(prev);
      next.add(docId);
      return next;
    });
    try {
      await apiService.deleteDocument(docId);
      await fetchDocuments();
    } catch (err) {
      console.error('Failed to delete document', err);
      const message = err instanceof Error ? err.message : 'Failed to delete document';
      setError(message);
      throw err;
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(docId);
        return next;
      });
    }
  }, [fetchDocuments]);

  return { documents, loading, error, refetch: fetchDocuments, deleteDocument, deletingIds };
};

interface UploadHookResult {
  upload: (file: File) => Promise<void>;
  uploading: boolean;
  error: string | null;
}

export const useUploadDocument = (userId?: string | null): UploadHookResult => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (file: File) => {
    if (!userId) {
      throw new Error('You must be signed in to upload documents.');
    }

    setUploading(true);
    setError(null);
    try {
      await apiService.uploadDocument(file);
    } catch (err: any) {
      console.error('Document upload failed', err);
      setError(err?.message || 'Upload failed');
      throw err;
    } finally {
      setUploading(false);
    }
  }, [userId]);

  return { upload, uploading, error };
};
