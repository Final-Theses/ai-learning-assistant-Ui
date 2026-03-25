export interface AskResponse {
  answer: string
  error?: string
}

export interface AskRequest {
  question: string
}

export interface IngestResponse {
  message: string
  status: string
  error?: string
}

export interface IngestRequest {
  file: File
}
