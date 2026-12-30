import { Clipboard } from '@angular/cdk/clipboard';
import { Component, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BreadcrumbComponent, BreadcrumbItem } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-breadcrumbs',
  imports: [BreadcrumbComponent, MatSnackBarModule],
  templateUrl: './breadcrumbs.component.html',
  host: { class: 'block min-w-max' },
})
export class BreadcrumbsComponent {
  readonly examples: BreadcrumbItem[][] = [2, 3].map((length) =>
    Array.from({ length }, (_, index) => ({
      label: `Level ${index + 1}`,
      ...(index < length - 1 ? { route: ['/documentation/intro'] } : {}),
    })),
  );
  private readonly clipboard = inject(Clipboard);
  private readonly snackBar = inject(MatSnackBar);

  copyBreadcrumbs(breadcrumbs: BreadcrumbItem[]): void {
    const copied = this.clipboard.copy(breadcrumbs.map((crumb) => crumb.label).join(' / '));
    this.snackBar.open(copied ? 'Breadcrumb copied' : 'Could not copy breadcrumb', 'Close', { duration: 3000 });
  }
}
