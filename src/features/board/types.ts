export type PostAuthor = {
  id: string;
  username: string;
  display_name: string;
  avatar_path: string | null;
};

export type BoardPost = {
  id: string;
  body: string | null;
  image_paths: string[];
  created_at: string;
  comment_count: number;
  section_id: number | null;
  author: PostAuthor | null;
  section: { name: string } | null;
};

export type BoardComment = {
  id: string;
  body: string;
  created_at: string;
  author: PostAuthor | null;
};

export type Community = { id: number; name: string; slug: string };
export type BoardSection = { id: number; slug: string; name: string };
export type HobbyTerm = { term_key: string; label: string; facet_values: string[] | null };
