export interface AskResponse {
  answer: string
  sources: string[]
  citations: Array<{
    title: string
    page: number
    text: string
  }>
  graph_paths?: Array<{
    path: string[]
    distance: number
  }>
  meta: Record<string, string>
  confidence: string
  mrr: number
  retrieval_method: string
  graph_used: boolean
  retrieval_time_ms: number
  generation_time_ms: number
  status: string
  note: string
}

export interface AskRequest {
  question: string
  n_context?: number
  few_shot?: boolean
}

export interface DocumentInfo {
  doc_id: string
  filename: string
  total_pages: number
  total_chunks: number
  ingested_at: string
}

export interface DocumentsResponse {
  total_documents: number
  documents: DocumentInfo[]
}

export interface UploadResponse {
  status?: string
  success?: boolean
  message?: string
  doc_id: string
  filename: string
  pages: number
  chunks: number
}

export interface IndexResponse {
  success: boolean
  indexed_chunks: number
  total_collection: number
  message: string
}

export interface SearchResponse {
  question: string
  results: Array<{
    id: string
    text: string
    distance: number
    doc_id: string
    page_num: number
    filename: string
  }>
  total_hits: number
}

export interface Conversation {
  id: string
  title: string
  created_at: string
  updated_at: string
  messages_count: number
}

export interface ConversationDetail extends Conversation {
  messages: Message[]
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
  metadata?: AskResponse
}

export interface CreateConversationRequest {
  title: string
}

export interface UpdateConversationRequest {
  title?: string
}

export interface CreateMessageRequest {
  content: string
}

export interface HealthResponse {
  status: string
  version: string
}

export interface ApiError {
  message: string
  code?: string
  status?: number
}
