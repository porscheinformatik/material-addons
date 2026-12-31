import { Component, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'example-header',
  imports: [MatIconModule, MatListModule, MatToolbarModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './example-header.component.html',
  styleUrl: './example-header.component.scss',
})
export class ExampleHeaderComponent {
  readonly mobileMenuOpen = input(false);
  readonly mobileMenuToggle = output<void>();

  protected readonly router = inject(Router);
  protected readonly navLinks = [
    { path: '/documentation', label: 'header.navigation.documentation' },
    { path: '/news', label: 'header.navigation.news' },
  ];
}
