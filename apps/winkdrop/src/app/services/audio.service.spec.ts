import { TestBed } from '@angular/core/testing';
import { AudioEngineService } from '@web-games/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AudioType, WINKDROP_AUDIO_TRACKS } from './audio-data';
import { AudioService } from './audio.service';

describe('AudioService', () => {
  let service: AudioService;
  let audioEngine: AudioEngineService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    audioEngine = TestBed.inject(AudioEngineService);
    service = TestBed.inject(AudioService);
  });

  it('should be created and register all Winkdrop tracks', () => {
    const registerSpy = vi.spyOn(audioEngine, 'registerTracks');
    TestBed.runInInjectionContext(() => new AudioService());
    expect(service).toBeTruthy();
    expect(registerSpy).toHaveBeenCalledWith(WINKDROP_AUDIO_TRACKS);
  });

  it('should play audio at playbackRate 1 when useNote is false', () => {
    const playSpy = vi.spyOn(audioEngine, 'play').mockImplementation(() => undefined);

    service.PlayAudio(AudioType.Swipe, false);

    expect(playSpy).toHaveBeenCalledWith(AudioType.Swipe, { playbackRate: 1 });
  });

  it('should escalate pitch rate when useNote is true and reset on SetMinNote', () => {
    const rates: number[] = [];
    vi.spyOn(audioEngine, 'play').mockImplementation((_id, options) => {
      rates.push(options?.playbackRate ?? 1);
    });

    service.PlayAudio(AudioType.TileRemove, true);
    service.PlayAudio(AudioType.TileRemove, true);

    expect(rates.length).toBe(2);
    expect(rates[1]).toBeGreaterThan(rates[0]);

    service.SetMinNote();
    service.PlayAudio(AudioType.TileRemove, true);
    expect(rates[2]).toBeCloseTo(rates[0], 5);
  });

  it('should wrap note back to min after exceeding max', () => {
    const rates: number[] = [];
    vi.spyOn(audioEngine, 'play').mockImplementation((_id, options) => {
      rates.push(options?.playbackRate ?? 1);
    });

    for (let i = 0; i < 25; i++) {
      service.PlayAudio(AudioType.TileRemove, true);
    }

    expect(rates.length).toBe(25);
    // NOTE_MIN=48, NOTE_MAX=71 -> 24th step hits 72 which wraps to 48
    expect(rates[23]).toBeCloseTo(Math.pow(2, (48 - 60) / 12), 5);
  });

  it('should toggle mute state and restore previous volume', () => {
    audioEngine.setSfxVolume(0.75);
    expect(service.isMuted).toBe(false);

    const mutedResult = service.toggleMute();
    expect(mutedResult).toBe(true);
    expect(service.isMuted).toBe(true);
    expect(audioEngine.getSfxVolume()).toBe(0);

    const unmutedResult = service.toggleMute();
    expect(unmutedResult).toBe(false);
    expect(service.isMuted).toBe(false);
    expect(audioEngine.getSfxVolume()).toBe(0.75);
  });
});
