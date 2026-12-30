import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { filter } from 'rxjs';
import { NavigationEntries } from '../../../navigation-entries';
import { ExampleHeaderComponent } from '../example-header/example-header.component';
import { ThemeService } from '../../services/theme.service';
import { VersionService } from '../../services/version.service';

@Component({
  selector: 'app-demo-shell',
  templateUrl: './demo-shell.component.html',
  styleUrls: ['./demo-shell.component.scss'],
  imports: [ExampleHeaderComponent, MatIconModule, RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe],
})
export class DemoShellComponent {
  protected readonly themeService = inject(ThemeService);
  protected readonly versionService = inject(VersionService);
  protected readonly navigationGroups = NavigationEntries.NAVIGATION_ENTRIES.filter(
    (entry) => entry.name === 'layout' || entry.name === 'components' || entry.name === 'directives',
  );
  protected readonly themes = this.themeService.availableThemes.filter((theme) => theme !== 'poa');
  protected readonly sidebarCollapsed = signal(inject(BreakpointObserver).isMatched('(max-width: 1023px)'));
  protected readonly mobileMenuOpen = signal(false);

  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);
  private readonly pageContent = viewChild<ElementRef<HTMLElement>>('pageContent');
  private readonly openGroups = signal<ReadonlySet<string>>(new Set());

  constructor() {
    this.breakpointObserver
      .observe('(max-width: 1023px)')
      .pipe(takeUntilDestroyed())
      .subscribe((state) => {
        this.sidebarCollapsed.set(state.matches);
        if (!state.matches) {
          this.mobileMenuOpen.set(false);
        }
      });
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        const pageContent = this.pageContent()?.nativeElement;
        if (pageContent) {
          pageContent.scrollTop = 0;
        }
        const path = event.urlAfterRedirects.split(/[?#]/)[0];
        this.openGroups.update((groups) => {
          const updated = new Set(groups);
          for (const group of this.navigationGroups) {
            if (group.children?.some((child) => child.route === path)) {
              updated.add(group.name);
            }
          }
          return updated.size === groups.size ? groups : updated;
        });
      });
  }

  protected toggleGroup(name: string): void {
    this.openGroups.update((groups) => {
      const updated = new Set(groups);
      if (updated.has(name)) {
        updated.delete(name);
      } else {
        updated.add(name);
      }
      return updated;
    });
  }

  protected isGroupOpen(name: string): boolean {
    return this.openGroups().has(name);
  }
}
