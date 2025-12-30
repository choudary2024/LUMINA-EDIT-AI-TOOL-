
export interface ImageState {
  original: string | null;
  edited: string | null;
  history: string[];
}

export interface ProcessingStatus {
  isProcessing: boolean;
  message: string;
  error: string | null;
}
