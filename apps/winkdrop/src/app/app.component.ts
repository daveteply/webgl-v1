import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterModule } from '@angular/router';
import { AppVisibilityService } from '@web-games/shared';
import { AppShell } from '@web-games/ui';
import { BrandMarkComponent } from './components/brand-mark/brand-mark.component';
import { ConfirmNavComponent } from './components/confirm-nav/confirm-nav.component';
import { APP_TITLE } from './constants';
import { AudioService } from './services/audio.service';
import { GameControlService } from './services/game-control.service';

@Component({
  selector: 'wd-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterModule, MatIconModule, MatButtonModule, MatDialogModule, AppShell, BrandMarkComponent],
})
export class AppComponent {
  readonly appTitle = APP_TITLE;

  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly audioService = inject(AudioService);
  private readonly gameControlService = inject(GameControlService);
  private readonly appVisibility = inject(AppVisibilityService);
  private readonly document = inject(DOCUMENT);

  constructor() {
    this.unregisterStaleServiceWorkers();
  }

  public get isMuted(): boolean {
    return this.audioService.isMuted;
  }

  public get isInGame(): boolean {
    return this.router.url.startsWith('/game');
  }

  public get isNewGameDisabled(): boolean {
    return this.gameControlService.boardDisabled();
  }

  public startNewGame(): void {
    this.gameControlService.requestNewGame();
  }

  @HostListener('document:visibilitychange')
  public onVisibilityChange(): void {
    this.appVisibility.VisibilityChanged.next(!this.document.hidden);
  }

  public toggleAudio(): void {
    this.audioService.toggleMute();
  }

  private unregisterStaleServiceWorkers(): void {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        if (registrations.length > 0) {
          Promise.all(registrations.map((r) => r.unregister())).then(() => {
            if (typeof caches !== 'undefined') {
              caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))));
            }
          });
        }
      });
    }
  }

  public navHome(): void {
    if (this.router.url === '/game') {
      const dialogRef = this.dialog.open(ConfirmNavComponent);
      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          this.router.navigate(['/']);
        }
      });
    }
  }
}
