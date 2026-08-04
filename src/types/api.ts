export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export interface SpaceXQueryOptions {
  page?: number;
  limit?: number;
  sort?: Record<string, 'asc' | 'desc'>;
  select?: string[];
}

export interface PaginatedResponse<T> {
  docs: T[];
  totalDocs: number;
  offset: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}