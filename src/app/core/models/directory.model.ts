export interface DirectoryItem {
  id: string;
  link?: string;
  title: string;
  address: string;
  lat: number;
  lon: number;
  phone: string;
  website: string | null;
  image: string;
  tags: DirectoryTag[];
  workHours: string;
}

export interface DirectoryTag {
  tid: string;
  name: string;
}

export interface DirectoryCategory {
  tid: string;
  name: string;
  parentId: string;
}
