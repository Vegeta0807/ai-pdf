import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PdfStateService {
  private _file: File | null = null;
  private fileSubject = new BehaviorSubject<File | null>(null);

  get file(): File | null {
    return this._file;
  }

  set file(f: File | null) {
    this._file = f;
    this.fileSubject.next(f);
  }

  get file$(): Observable<File | null> {
    return this.fileSubject.asObservable();
  }
}
