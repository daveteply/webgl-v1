import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TextZoom } from '@web-games/ui';
import { GameBoardSplashComponent } from '../game-board-splash/game-board-splash.component';
import { GameBoardComponent } from '../game-board/game-board.component';

@Component({
  selector: 'wd-game-container',
  templateUrl: './game-container.component.html',
  styleUrls: ['./game-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    TextZoom,
    GameBoardComponent,
    GameBoardSplashComponent,
  ],
})
export class GameContainerComponent {
  score = 0;
  level = 1;

  updateScore(newScore: number): void {
    this.score = newScore;
  }

  updateLevel(newLevel: number): void {
    this.level = newLevel;
  }
}
