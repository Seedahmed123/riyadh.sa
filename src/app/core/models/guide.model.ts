export interface GuideWaypoint {
  title: string;
  address: string;
  lat: number;
  lon: number;
  body: string;
  summary: string;
}

export interface Guide {
  nid: string;
  link?: string;
  title: string;
  body: string;
  field_image?: string;
  images?: string[];
  category?: string;
  created?: number;
  views?: number;
  likes?: number;
  rating?: number;
  waypoints?: GuideWaypoint[];
}
