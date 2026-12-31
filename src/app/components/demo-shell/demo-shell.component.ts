import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from '@porscheinformatik/material-addons';
import { filter } from 'rxjs';
import { NavigationEntries } from '../../../navigation-entries';
import { ExampleHeaderComponent } from '../example-header/example-header.component';
import { ThemeService } from '../../services/theme.service';
import { VersionService } from '../../services/version.service';

@Component({
  selector: 'app-demo-shell',
  templateUrl: './demo-shell.component.html',
  styleUrls: ['./demo-shell.component.scss'],
  imports: [
    ExampleHeaderComponent,
    ButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    TranslatePipe,
  ],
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
  protected readonly searchQuery = signal('');

  protected readonly filteredNavigationGroups = computed(() =>
    this.navigationGroups.map((entry) => ({
      ...entry,
      children: entry.children?.filter(
        (child) => child.name !== 'colors' && child.route && (this.matchesSearch(entry.i18n) || this.matchesSearch(child.i18n)),
      ),
    })),
  );
  protected readonly hasSearchResults = computed(
    () =>
      this.matchesSearch('intro.title') ||
      this.matchesSearch('layouts.demos.colors') ||
      this.filteredNavigationGroups().some((entry) => entry.children?.length),
  );

  private readonly translate = inject(TranslateService);
  private readonly searchLabels = new Map(
    [
      'intro.title',
      'layouts.demos.colors',
      ...this.navigationGroups.flatMap((entry) => [entry.i18n, ...(entry.children?.map((child) => child.i18n) ?? [])]),
    ].map((key) => [key, this.translate.translate(key)]),
  );
  private readonly normalizedSearch = computed(() => this.searchQuery().trim().toLocaleLowerCase());
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);
  private readonly pageContent = viewChild<ElementRef<HTMLElement>>('pageContent');
  private readonly openGroups = signal<ReadonlySet<string>>(new Set());
  private readonly searchOpenGroups = signal<ReadonlySet<string>>(new Set());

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
    const openGroups = this.normalizedSearch() && name !== 'settings' ? this.searchOpenGroups : this.openGroups;
    openGroups.update((groups) => {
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
    const groups = this.normalizedSearch() && name !== 'settings' ? this.searchOpenGroups() : this.openGroups();
    return groups.has(name);
  }

  protected updateSearch(query: string): void {
    this.searchQuery.set(query);
    this.searchOpenGroups.set(new Set(this.navigationGroups.map((entry) => entry.name)));
  }

  protected matchesSearch(key: string): boolean {
    const label: unknown = this.searchLabels.get(key)?.();
    return !this.normalizedSearch() || (typeof label === 'string' && label.toLocaleLowerCase().includes(this.normalizedSearch()));
  }
}
