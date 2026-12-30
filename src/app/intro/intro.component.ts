import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { PageSectionComponent } from '../components/page-section/page-section.component';

@Component({
  selector: 'app-intro',
  templateUrl: './intro.component.html',
  styleUrls: ['./intro.component.scss'],
  imports: [MatButtonModule, MatIconModule, PageSectionComponent, TranslatePipe],
})
export class IntroComponent {
  readonly currentYear = new Date().getFullYear();
  private readonly breakpointObserver = inject(BreakpointObserver);

  scrollToSection(section: HTMLElement): void {
    section.scrollIntoView({
      behavior: this.breakpointObserver.isMatched('(prefers-reduced-motion: reduce)') ? 'instant' : 'smooth',
    });
  }
}
