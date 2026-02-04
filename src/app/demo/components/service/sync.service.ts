import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SyncPromptService {
  private _showConfirm$ = new Subject<number>();
  showConfirm$ = this._showConfirm$.asObservable();

  pedirConfirmacion(pendientes: number) {
    this._showConfirm$.next(pendientes);
  }
}
