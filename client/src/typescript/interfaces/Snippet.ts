import { Model } from '.';

export interface NewSnippet {
  title: string;
  description?: string;
  language: string;
  code: string;
  docs?: string;
  isPinned: boolean;
  tags: string[];
  folderId?: number | null;
}

export interface Snippet extends Model, NewSnippet { }

