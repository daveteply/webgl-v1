import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GameControlService {
  readonly boardDisabled = signal(false);

  private readonly newGameRequestedSource = new Subject<void>();
  readonly newGameRequested$ = this.newGameRequestedSource.asObservable();

  public setBoardDisabled(disabled: boolean): void {
    this.boardDisabled.set(disabled);
  }

  public requestNewGame(): void {
    if (!this.boardDisabled()) {
      this.newGameRequestedSource.next();
    }
  }
}
