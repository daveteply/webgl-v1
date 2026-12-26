import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AppComponent } from './app.component';
import { APP_TITLE } from './constants';
import { AudioService } from './services/audio.service';
import { GameControlService } from './services/game-control.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent, RouterModule.forRoot([]), MatDialogModule],
    }).compileComponents();
  });

  it('should create the app with default title and Winkdrop header elements', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    const compiled = fixture.nativeElement as HTMLElement;

    expect(app).toBeTruthy();
    expect(app.appTitle).toBe(APP_TITLE);
    expect(compiled.querySelector('wg-app-shell')).toBeTruthy();
    expect(compiled.querySelector('button.home-link')).toBeTruthy();
    expect(compiled.querySelector('wd-brand-mark')).toBeTruthy();
    expect(compiled.querySelector('button.audio-toggle')).toBeTruthy();
    expect(compiled.querySelector('button.new-game-btn')).toBeNull();
  });

  it('should show New Game button in header on /game and dispatch through GameControlService', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const gameControl = TestBed.inject(GameControlService);

    vi.spyOn(router, 'url', 'get').mockReturnValue('/game');
    const requestSpy = vi.spyOn(gameControl, 'requestNewGame');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const newGameBtn = compiled.querySelector('button.new-game-btn') as HTMLButtonElement | null;
    expect(newGameBtn).toBeTruthy();

    app.startNewGame();
    expect(requestSpy).toHaveBeenCalledTimes(1);
  });

  it('should toggle audio mute state through AudioService', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const audioService = TestBed.inject(AudioService);
    const toggleSpy = vi.spyOn(audioService, 'toggleMute');

    const initialMuted = app.isMuted;
    app.toggleAudio();

    expect(toggleSpy).toHaveBeenCalledTimes(1);
    expect(app.isMuted).toBe(!initialMuted);
  });

  it('should not open confirm dialog when navigating home from outside /game', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const dialog = (app as unknown as { dialog: MatDialog }).dialog;
    const openSpy = vi.spyOn(dialog, 'open');

    app.navHome();
    expect(openSpy).not.toHaveBeenCalled();
  });

  it('should open confirm dialog on /game and navigate home when confirmed', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const router = (app as unknown as { router: Router }).router;
    const dialog = (app as unknown as { dialog: MatDialog }).dialog;

    vi.spyOn(router, 'url', 'get').mockReturnValue('/game');
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const openSpy = vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () => of(true),
    } as MatDialogRef<unknown>);

    app.navHome();
    expect(openSpy).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('should not navigate home when confirm dialog is cancelled', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const router = (app as unknown as { router: Router }).router;
    const dialog = (app as unknown as { dialog: MatDialog }).dialog;

    vi.spyOn(router, 'url', 'get').mockReturnValue('/game');
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const openSpy = vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () => of(false),
    } as MatDialogRef<unknown>);

    app.navHome();
    expect(openSpy).toHaveBeenCalled();
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
