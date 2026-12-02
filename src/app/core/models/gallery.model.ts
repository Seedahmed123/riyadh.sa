export interface GalleryItem {
  nid: string;
  link?: string;
  title: string;
  field_image: string;
  images: string[];
  category?: string;
  categoryName?: string;
  body?: string;
  body_summary?: string;
  author?: string;
  organizer?: string;
  created?: number;
  start_date?: number;
  finish_date?: number;
  cost?: string;
  phone?: string;
  email?: string;
  website?: { uri: string; title: string } | null;
  tags?: string[];
  views?: number;
  rating?: number;
  likes?: number;
  lat?: number;
  lng?: number;
  address?: string;
}

export interface GalleryCategory {
  tid: string;
  name: string;
}
