import type {

  AskRequest,
  AskResponse,
  DocumentsResponse,
  UploadResponse,
  IndexResponse,
  SearchResponse,
  HealthResponse,
} from '../types/api';
import { apiClient } from './apiClient';

class ApiService {
  async getHealth(): Promise<HealthResponse> {
    return apiClient.get<HealthResponse>('/health');
  }
  async askQuestion(
    question: string,
    options?: { n_context?: number; few_shot?: boolean }
  ): Promise<AskResponse> {
    const payload: AskRequest = { question, ...options };
    return apiClient.post<AskResponse>('/ask', payload);
  }
  async getDocuments(): Promise<DocumentsResponse> {
    console.log('Fetching documents via apiService from /documents endpoint...');
    try {
      const response = await apiClient.get<DocumentsResponse>('/documents');
      console.log('Documents fetched successfully:', response);
      return response;
    } catch (error: any) {
      console.error('Failed to fetch documents in apiService:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        error
      });
      throw error;
    }
  }
  async uploadDocument(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    console.log('[uploadDocument] Starting upload with file:', {
      name: file.name,
      size: file.size,
      type: file.type,
      endpoint: '/api/v1/upload'
    });
    
    try {
      const response = await apiClient.post<UploadResponse>('/upload', formData);
      console.log('[uploadDocument] ✅ Upload succeeded:', response);
      return response;
    } catch (error: any) {
      const errorDetails = {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers,
      };
      
      console.error('[uploadDocument] ❌ Upload failed:', errorDetails);
      
      // Provide user-friendly error messages
      let userMessage = 'Upload failed. ';
      const responseDetail = error.response?.data?.detail;
      const parsedDetail = Array.isArray(responseDetail)
        ? responseDetail.map((item: any) => item?.msg).filter(Boolean).join(', ')
        : responseDetail;
      
      if (!error.response) {
        userMessage += 'Backend is not accessible. Make sure the API is running on http://localhost:8000';
      } else if (error.response.status === 400) {
        userMessage += parsedDetail || 'Invalid file format or file too large (max 20MB).';
      } else if (error.response.status === 401) {
        userMessage += 'Authentication failed. Please log in again.';
      } else if (error.response.status === 422) {
        userMessage += parsedDetail || 'Request payload is invalid. Please select a supported file and retry.';
      } else if (error.response.status === 413) {
        userMessage += 'File is too large. Maximum size is 20MB.';
      } else if (error.response.status === 500) {
        userMessage += 'Server error. Please try again later.';
      } else if (error.response.status >= 400 && error.response.status < 500) {
        userMessage += `Client error (${error.response.status}): ${error.response.data?.message || parsedDetail || 'Invalid request'}`;
      } else if (error.response.status >= 500) {
        userMessage += `Server error (${error.response.status}). Please try again.`;
      }
      
      const uploadError = new Error(userMessage);
      (uploadError as any).originalError = error;
      throw uploadError;
    }
  }

  async deleteDocument(docId: string): Promise<void> {
    if (!docId) {
      throw new Error('Missing document id');
    }
    await apiClient.delete<void>(`/documents/${encodeURIComponent(docId)}`);
  }
  async indexDocuments(): Promise<IndexResponse> {
    return apiClient.post<IndexResponse>('/index');
  }
  async searchDocuments(question: string, k: number = 5): Promise<SearchResponse> {
    return apiClient.post<SearchResponse>('/search', null, {
      params: { question, k },
    });
  }
}

export const apiService = new ApiService();
