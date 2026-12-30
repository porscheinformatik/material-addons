import { Injectable, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ResolveFn, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';

export function translatedTitle(key: string): ResolveFn<string> {
  return () => inject(TranslateService).get(key) as Observable<string>;
}

@Injectable({ providedIn: 'root' })
export class DemoTitleStrategy extends TitleStrategy {
  readonly title = signal('');

  private readonly browserTitle = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot);
    this.title.set(title ?? '');
    if (title !== undefined) {
      this.browserTitle.setTitle(title);
    }
  }
}
