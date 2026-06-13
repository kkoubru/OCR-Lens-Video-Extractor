export interface BatchItem {
  id: string;
  name: string;
  timestamp: string;
  screenshot: string; // Base64 data URL
  status: "pending" | "processing" | "done" | "failed";
  text?: string;
  errorMessage?: string;
}

export interface CaptureLog {
  id: string;
  timestamp: string;
  text: string;
  engine: "Tesseract Local" | "Gemini Cloud";
  isCopied: boolean;
  cropCoordinates: { x: number; y: number; w: number; h: number };
}

export interface CropArea {
  x: number; // Percent 0 to 100
  y: number; // Percent 0 to 100
  w: number; // Percent 0 to 100
  h: number; // Percent 0 to 100
}

export interface ShortcutsConfig {
  triggerCapture: string; // Alt+C
  togglePlay: string; // Space
  clearText: string; // Alt+X
  refineText: string; // Alt+R
  addToBatch: string; // Alt+B
}

export type ActiveTab = "ocr" | "batch" | "shortcuts" | "settings";
