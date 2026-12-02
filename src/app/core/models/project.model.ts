export interface Project {
  nid: string;
  title: string;
  body: string;
  /** First image URL — used for list cards */
  field_image?: string;
  /** All image URLs — used for the gallery tab */
  images?: string[];
  type?: string;
  status?: string;
  progress?: number;

  // ── Map / location ──────────────────────────────────────────────────────────
  lat?: number;
  lng?: number;
  address?: string;

  // ── Detail meta ─────────────────────────────────────────────────────────────
  company?: string;
  architect?: string;
  construction_dates?: string;
  phone?: string;
  website?: { uri: string; title?: string };
  /** Human-readable category name (first category from the API array) */
  category?: string;
  created?: number;
  color?: string;
  link?: string; // optional override for the "Read More" link

  // ── Nested sub-projects / stations ──────────────────────────────────────────
  subProjects?: Project[];
}

export interface ProjectCategory {
  tid: string;
  name: string;
}
