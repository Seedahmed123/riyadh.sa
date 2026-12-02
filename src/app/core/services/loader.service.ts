import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  visible = signal<boolean>(false);
  shortLoaderVisible = signal<boolean>(false);

  show(): void {
    this.visible.set(true);
  }

  hide(): void {
    setTimeout(() => {
      this.visible.set(false);
    }, 500);
  }

  showShort(): void {
    this.shortLoaderVisible.set(true);
  }

  hideShort(): void {
    this.shortLoaderVisible.set(false);
  }
}
