import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class MetaService {
  private title = inject(Title);
  private meta = inject(Meta);

  setTitle(title: string): void {
    this.title.setTitle(title);
    this.meta.updateTag({ property: 'og:title', content: title });
  }

  setDescription(description: string): void {
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:description', content: description });
  }

  setKeywords(keywords: string): void {
    this.meta.updateTag({ name: 'keywords', content: keywords });
  }

  setOgImage(url: string): void {
    this.meta.updateTag({ property: 'og:image', content: url });
  }

  updateMetaTags(tags: {
    title?: string;
    description?: string;
    keywords?: string;
    image?: string;
  }): void {
    if (tags.title) this.setTitle(tags.title);
    if (tags.description) this.setDescription(tags.description);
    if (tags.keywords) this.setKeywords(tags.keywords);
    if (tags.image) this.setOgImage(tags.image);
  }
}
