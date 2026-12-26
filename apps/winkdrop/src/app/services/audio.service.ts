import { Injectable, inject } from '@angular/core';
import { AudioEngineService } from '@web-games/shared';
import { AudioType, WINKDROP_AUDIO_TRACKS } from './audio-data';

@Injectable({
  providedIn: 'root',
})
export class AudioService {
  private readonly audioEngine = inject(AudioEngineService);
  private lastVolume = 1;

  constructor() {
    this.audioEngine.registerTracks(WINKDROP_AUDIO_TRACKS);
    const initialVolume = this.audioEngine.getSfxVolume();
    if (initialVolume > 0) {
      this.lastVolume = initialVolume;
    }
  }

  public get isMuted(): boolean {
    return this.audioEngine.getSfxVolume() <= 0;
  }

  public toggleMute(): boolean {
    if (this.isMuted) {
      const restoreVolume = this.lastVolume > 0 ? this.lastVolume : 1;
      this.audioEngine.setSfxVolume(restoreVolume);
      return false;
    }

    const currentVolume = this.audioEngine.getSfxVolume();
    if (currentVolume > 0) {
      this.lastVolume = currentVolume;
    }
    this.audioEngine.setSfxVolume(0);
    return true;
  }

  public SetMinNote(): void {
    this.audioEngine.resetNoteScale();
  }

  public PlayAudio(audioType: AudioType, useNote = false): void {
    const playbackRate = useNote ? this.audioEngine.nextNoteRate() : 1;
    this.audioEngine.play(audioType, { playbackRate });
  }
}
