export interface Post {
  nid: string;
  title: string;
  body: string;
  body_summary?: string;
  field_image?: string;
  author?: string;
  author_uid?: string;
  author_image?: string;
  created: string;
  category?: string;
  categoryName?: string;
  tags?: string[];
  comments_count?: number;
  likes?: number;
  views?: number;
  link?: string;           // optional override for the "Read More" link
}

export interface PostComment {
  cid: string;
  subject: string;
  comment_body: string;
  name: string;
  created: string;
}

export interface PostCategory {
  tid: string;
  name: string;
}
