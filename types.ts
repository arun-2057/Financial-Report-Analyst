
export enum AppState {
  IDLE = 'IDLE',
  PROCESSING_PDF = 'PROCESSING_PDF',
  ANALYZING = 'ANALYZING',
  READY = 'READY',
  CHATTING = 'CHATTING',
}

export interface FinancialMetric {
  metric: string;
  value: string;
  commentary?: string;
}

export interface RevenueTrend {
  stream: string;
  value: string;
  commentary: string;
}

export interface AnalysisResult {
  summary: string;
  keyMetrics: FinancialMetric[];
  revenueTrends: RevenueTrend[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
