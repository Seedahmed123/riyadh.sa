import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SpeechService {
  private synth = window.speechSynthesis;
  speaking = signal<boolean>(false);

  speak(text: string, lang?: string): void {
    if (this.synth.speaking) {
      this.synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'en' ? 'en-US' : 'ar-SA';

    utterance.onstart = () => this.speaking.set(true);
    utterance.onend = () => this.speaking.set(false);
    utterance.onerror = () => this.speaking.set(false);

    this.synth.speak(utterance);
  }

  stop(): void {
    if (this.synth.speaking) {
      this.synth.cancel();
    }
    this.speaking.set(false);
  }
}
