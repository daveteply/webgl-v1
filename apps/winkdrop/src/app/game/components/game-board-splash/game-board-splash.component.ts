import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { GameSplash, GameSplashService, SplashType } from '../../services/game-splash.service';

@Component({
  selector: 'wd-game-board-splash',
  templateUrl: './game-board-splash.component.html',
  styleUrls: ['./game-board-splash.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
})
export class GameBoardSplashComponent implements OnInit, OnDestroy {
  private subscription: Subject<boolean> = new Subject<boolean>();
  private readonly gameSplashService = inject(GameSplashService);

  private readonly DECAY_TIME = 4000;
  private nextId = 0;

  public timeBonus?: number;
  public superTimeBonus?: number;
  public matchLengthBonus?: number;
  public hintLoss?: number;

  public splashItems: GameSplash[] = [];

  public splashType = SplashType;

  ngOnInit(): void {
    this.gameSplashService.gameSplashState$.pipe(takeUntil(this.subscription)).subscribe((scoreSplash: GameSplash) => {
      // remove expired elements
      this.splashItems = this.splashItems.filter(
        (item) => item.timestamp && Date.now() - item.timestamp < this.DECAY_TIME,
      );

      this.splashItems?.push(Object.assign({ id: ++this.nextId, timestamp: Date.now() }, scoreSplash));
    });
  }

  ngOnDestroy(): void {
    this.subscription.next(true);
    this.subscription.complete();
  }
}
