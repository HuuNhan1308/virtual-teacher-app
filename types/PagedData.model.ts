export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PagedData<T> {
  results: T[];
  pagination: Pagination;
}
