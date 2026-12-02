export interface EventItem {
  nid: string;
  link?: string;
  title: string;
  body: string;
  body_summary?: string;
  field_date: string;
  field_date_end?: string;
  location?: string;
  field_image: string;
  images?: string[];
  category?: string;
  author?: string;
  organizer?: string;
  tags?: string[];
  tag_ids?: string[];   // tag target_ids — used to fetch related-by-tags
  video?: string;
  /** Latitude / longitude from the geofield */
  lat?: number;
  lng?: number;
  price?: string;
  views_count?: number;
  likes?: number;
  links?: string;
  /** Stringified milliseconds (same shape as field_date) — matches ApiService.toMs() */
  created?: string;
}

export interface EventCategory {
  tid: string;
  name: string;
}
