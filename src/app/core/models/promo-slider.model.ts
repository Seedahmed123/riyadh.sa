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

/** A slide's video: an uploaded file ("file") or an address on another site ("embed"). */
export interface PromoSlideVideo {
  url: string;
  type: 'file' | 'embed';
}

export interface PromoSlide {
  link: string;
  image: PromoSlideImage;
  /** Present when the slide has a video; the image is then its cover. */
  video?: PromoSlideVideo | null;
}
