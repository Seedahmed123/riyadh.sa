export interface SidebarItem {
  title: string;
  url?: string;
  icon?: string;
  children?: SidebarItem[];
  active?: boolean;
}

export interface SidebarData {
  items: SidebarItem[];
  promo?: PromoSlide[];
}

export interface PromoSlide {
  title: string;
  image: string;
  url?: string;
}
