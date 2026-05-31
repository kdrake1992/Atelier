import type { PostAuthor } from '@/features/board/types';

export type FeedPost = {
  id: string;
  body: string | null;
  image_paths: string[];
  created_at: string;
  comment_count: number;
  like_count: number;
  liked_by_me: boolean;
  author: PostAuthor | null;
};

export type PostVisibility = 'public' | 'followers';
