// Extraction and Download Types

export interface StatusMessage {
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface ExtractResponse {
  success: boolean;
  html?: string;
  url?: string;
  error?: string;
}

export interface DownloadResponse {
  success: boolean;
  error?: string;
}

export interface DownloadRequest {
  action: 'downloadMarkdown';
  content: string;
  filename: string;
}

// Chrome Storage Types
export interface StoredSettings {
  provider?: string;
  model?: string;
  apiKey?: string;
  extractedMarkdown?: string;
}

