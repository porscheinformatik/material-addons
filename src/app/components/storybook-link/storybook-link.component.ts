import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-storybook-link',
  imports: [MatButtonModule, MatIconModule],
  host: { class: 'block' },
  styles: `
    :host {
      --mat-button-outlined-label-text-color: var(--demo-accent);
      --mat-button-outlined-outline-color: var(--demo-accent);
    }
  `,
  template: `
    <a mat-stroked-button class="w-full" [href]="href()" target="_blank" rel="noopener noreferrer">
      Storybook
      <mat-icon iconPositionEnd>open_in_new</mat-icon>
    </a>
  `,
})
export class StorybookLinkComponent {
  readonly href = input.required<string>();
}
