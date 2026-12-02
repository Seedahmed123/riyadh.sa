export interface Panorama {
  nid: string;
  link?: string;
  title: string;
  field_panorama_src: string;
  field_image?: string;
  category?: string;
  body?: string;
}

export interface PanoramaCategory {
  tid: string;
  name: string;
}
