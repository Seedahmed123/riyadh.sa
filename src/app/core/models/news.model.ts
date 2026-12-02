export interface NewsItem {
  nid: string;
  title: string;
  body: string;
  field_image: string;
  images: string[];        // all image URLs for carousel
  created: string;
  body_summary?: string;
  category?: string;
  tags?: string[];         // hashtag strings (without #)
  tag_ids?: string[];      // tag target_ids — used to fetch related-by-tags
  link?: string;           // optional override for the "Read More" link
  views_count?: number;
  likes?: number;
  author?: string;
}

export interface NewsCategory {
  tid: string;
  name: string;
}

export interface ArticleComment {
  cid: string;
  subject: string;
  body: string;
  created: string;
  author: string;
}
