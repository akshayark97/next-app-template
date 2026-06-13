/**
 * Generic API response envelope — wrap all server-action returns in this.
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

/**
 * Paginated list response — use when returning large lists.
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

/**
 * File upload result — returned by the uploadFile server action.
 */
export interface FileUploadResult {
  url: string;
  size: number;
  type: string;
  filename?: string;
}

/**
 * Minimal user shape used throughout the app.
 */
export interface AppUser {
  id: string;
  name: string | null;
  email: string | null;
}
