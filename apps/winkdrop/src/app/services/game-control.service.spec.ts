import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { GameControlService } from './game-control.service';

describe('GameControlService', () => {
  let service: GameControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GameControlService);
  });

  it('should emit new game requests when board is enabled', () => {
    const spy = vi.fn();
    service.newGameRequested$.subscribe(spy);

    service.requestNewGame();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should ignore new game requests while board is disabled', () => {
    const spy = vi.fn();
    service.newGameRequested$.subscribe(spy);

    service.setBoardDisabled(true);
    service.requestNewGame();
    expect(spy).not.toHaveBeenCalled();

    service.setBoardDisabled(false);
    service.requestNewGame();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
