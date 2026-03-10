// === API Request/Response Types ===

export interface SendFaxRequest {
  to: string;
  document: string; // base64 encoded PDF
  filename?: string;
}

export interface FaxResponse {
  id: string;
  status: FaxStatus;
  pages?: number;
  created_at?: string;
  completed_at?: string;
}

export type FaxStatus = "queued" | "sending" | "delivered" | "failed";

export interface FaxListResponse {
  data: FaxResponse[];
  has_more: boolean;
}

export interface AccountResponse {
  credits_remaining: number;
  faxes_sent: number;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

// === Validation ===

const GERMAN_FAX_REGEX = /^\+49\d{2,14}$/;

export function isValidGermanFaxNumber(number: string): boolean {
  return GERMAN_FAX_REGEX.test(number.replace(/\s/g, ""));
}

export function isValidBase64Pdf(content: string): boolean {
  // Check if it starts with PDF magic bytes in base64 (JVBERi0 = %PDF-)
  return content.startsWith("JVBERi0");
}

// === Constants ===

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const API_VERSION = "v1";
