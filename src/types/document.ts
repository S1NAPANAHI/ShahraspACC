export interface Document {
  id: string;
  title: string;
  description: string | null;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  data_url: string;
  created_at: string;
  updated_at: string;
  number?: string;
}

export interface CreateDocumentInput {
  title: string;
  description?: string | null;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  data_url: string;
  number?: string;
}

export interface UpdateDocumentInput {
  id: string;
  title?: string;
  description?: string;
  file_name?: string;
  mime_type?: string;
  size_bytes?: number;
  data_url?: string;
}
