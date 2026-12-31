import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../components/content-navigation/content-navigation.component';
import { PageSectionComponent } from '../components/page-section/page-section.component';
import { SectionScrollService } from '../components/page-section/section-scroll.service';

@Component({
  selector: 'app-intro',
  templateUrl: './intro.component.html',
  styleUrls: ['./intro.component.scss'],
  imports: [ContentNavigationComponent, MatButtonModule, MatIconModule, PageSectionComponent, TranslatePipe],
})
export class IntroComponent {
  protected readonly currentYear = new Date().getFullYear();
  private readonly sectionScroll = inject(SectionScrollService);

  protected scrollToSection(section: HTMLElement): void {
    this.sectionScroll.scrollTo(section);
  }
}
