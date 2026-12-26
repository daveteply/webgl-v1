import { TestBed } from '@angular/core/testing';
import { BrandMarkComponent } from './brand-mark.component';

describe('BrandMarkComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrandMarkComponent],
    }).compileComponents();
  });

  it('should render header wordmark variant by default', () => {
    const fixture = TestBed.createComponent(BrandMarkComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.brand-header')).toBeTruthy();
    expect(el.querySelector('.brand-wordmark')?.textContent?.trim()).toBe('Winkdrop');
  });

  it('should render hero emblem variant when requested', () => {
    const fixture = TestBed.createComponent(BrandMarkComponent);
    fixture.componentRef.setInput('variant', 'hero');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.brand-hero')).toBeTruthy();
    expect(el.querySelector('.hero-emblem')).toBeTruthy();
  });
});
