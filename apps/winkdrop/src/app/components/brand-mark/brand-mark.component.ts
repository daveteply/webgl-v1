import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'wd-brand-mark',
  templateUrl: './brand-mark.component.html',
  styleUrl: './brand-mark.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandMarkComponent {
  readonly variant = input<'header' | 'hero'>('header');
}
