import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { BrandMarkComponent } from '../../../components/brand-mark/brand-mark.component';
import { APP_TITLE, MATCH_MINIUM_LENGTH } from '../../../constants';

@Component({
  selector: 'wd-intro-container',
  templateUrl: './intro-container.component.html',
  styleUrls: ['./intro-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterModule, MatButtonModule, BrandMarkComponent],
})
export class IntroContainerComponent {
  public matchLength = MATCH_MINIUM_LENGTH;

  appTitle = APP_TITLE;
}
