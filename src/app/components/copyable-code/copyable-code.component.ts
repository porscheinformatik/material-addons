import { ClipboardModule } from '@angular/cdk/clipboard';
import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-copyable-code',
  imports: [ClipboardModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  host: { class: 'block min-w-0' },
  styles: `
    :host {
      --mat-icon-button-icon-color: var(--demo-accent);
    }
  `,
  template: `
    <div class="flex min-w-0 items-center gap-2 rounded-xl border border-(--demo-border) bg-(--demo-surface) pl-4">
      <code class="min-w-0 flex-1 overflow-x-auto text-sm whitespace-nowrap">{{ code() }}</code>
      <button
        mat-icon-button
        type="button"
        class="shrink-0"
        [title]="copyTitle()"
        [cdkCopyToClipboard]="code()"
        (cdkCopyToClipboardCopied)="reportCopy($event)"
      >
        <mat-icon>content_copy</mat-icon>
      </button>
    </div>
  `,
})
export class CopyableCodeComponent {
  readonly code = input.required<string>();
  readonly copyTitle = input('Copy code');

  private readonly snackBar = inject(MatSnackBar);

  protected reportCopy(copied: boolean): void {
    this.snackBar.open(copied ? 'Copied to clipboard' : 'Could not copy to clipboard', 'Close', { duration: 3000 });
  }
}
