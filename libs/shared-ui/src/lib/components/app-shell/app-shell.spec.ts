import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppShell } from './app-shell';

@Component({
  imports: [AppShell],
  template: `<wg-app-shell><p class="projected">Game Content</p></wg-app-shell>`,
})
class TestHostComponent {}

describe('AppShell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  it('should render layout frame and project stage content', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const hostEl = fixture.nativeElement as HTMLElement;
    const layout = hostEl.querySelector('.app-layout');
    const stage = hostEl.querySelector('.app-shell-stage');
    const projected = hostEl.querySelector('.projected');

    expect(layout).toBeTruthy();
    expect(stage).toBeTruthy();
    expect(projected?.textContent).toBe('Game Content');
  });
});
