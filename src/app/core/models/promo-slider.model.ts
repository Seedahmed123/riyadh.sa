export interface PromoSlideImage {
  target_id: number;
  url: string;
  alt: string;
  title: string;
  width?: number;
  height?: number;
  preview?: {
    medium?: string;
    thumbnail?: string;
  };
}

export interface PromoSlide {
  link: string;
  image: PromoSlideImage;
}
