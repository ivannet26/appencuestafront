import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BehaviorSubject, fromEvent, merge } from 'rxjs';
import { mapTo, startWith } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ConectividadService {
  private doc = inject(DOCUMENT);

  private readonly _isOnline$ = new BehaviorSubject<boolean>(navigator.onLine);
  readonly isOnline$ = this._isOnline$.asObservable();

  constructor() {
    // online y offline events del browser
    merge(
      fromEvent(window, 'online').pipe(mapTo(true)),
      fromEvent(window, 'offline').pipe(mapTo(false))
    )
      .pipe(startWith(navigator.onLine))
      .subscribe((online) => this._isOnline$.next(online));
  }

  get isOnlineSnapshot(): boolean {
    return this._isOnline$.value;
  }
}
