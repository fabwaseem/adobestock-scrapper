// app/types.ts

export interface SearchParams {
  query: string;
  page: number;
  limit: number;
  contentType: {
    photo: boolean;
    illustration: boolean;
    vector: boolean;
    video: boolean;
    template: boolean;
    "3d": boolean;
    audio: boolean;
  };
  safeSearch: boolean;
}

export interface SearchResult {
  id: string;
  title: string;
  thumbnailUrl: string;
}

export interface SearchResponse {
  total_items: number;
  num_pages: number;
  total: number;
  search_page: number;
  items: {
    [key: string]: {
      id32: string;
      title: string;
      thumbnail_url: string;
    };
  };
}
