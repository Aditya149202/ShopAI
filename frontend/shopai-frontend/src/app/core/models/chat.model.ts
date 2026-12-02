export interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type ChatMode = 'general' | 'recommend' | 'compare';

export interface ChatRequest {
  message: string;
  mode: ChatMode;
  product_ids?: number[];
  history: ChatHistoryMessage[];
}

export interface ChatResponse {
  reply: string;
  action: 'cancel_order' | null;
  order_id: number | null;
  used_fallback: boolean;
}
