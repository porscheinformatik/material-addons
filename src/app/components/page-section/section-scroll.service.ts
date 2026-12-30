import { BreakpointObserver } from '@angular/cdk/layout';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SectionScrollService {
  private readonly breakpointObserver = inject(BreakpointObserver);

  scrollTo(section: HTMLElement): void {
    section.scrollIntoView({
      behavior: this.breakpointObserver.isMatched('(prefers-reduced-motion: reduce)') ? 'instant' : 'smooth',
    });
  }
}
