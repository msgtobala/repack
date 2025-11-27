// SEO Analysis Types

export interface SEOImprovement {
  category: string;
  issue: string;
  recommendation: string;
  before: string;
  after: string;
}

export interface SEOAnalysis {
  score: number;
  improvements: SEOImprovement[];
}

export interface SEOResultsProps {
  analysis: SEOAnalysis;
}

// Provider Types
export interface Provider {
  name: string;
  baseUrl: string;
  models: string[];
}

export type ProviderType = 'openai' | 'gemini';

// OpenAI API Types
export interface OpenAIErrorResponse {
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
  message?: string;
}

export interface OpenAIMessage {
  role: string;
  content: string;
}

export interface OpenAIChoice {
  message: OpenAIMessage;
  finish_reason?: string;
  index?: number;
}

export interface OpenAIResponse {
  choices: OpenAIChoice[];
  model?: string;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export interface ParsedAnalysisResponse {
  score?: number;
  improvements?: SEOImprovement[];
}

// Analysis Result (alias for SEOAnalysis, used in AnalyzeTab)
export type AnalysisResult = SEOAnalysis;

