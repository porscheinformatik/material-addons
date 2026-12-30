import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-storybook-link',
  imports: [MatButtonModule, MatIconModule],
  host: { class: 'block' },
  template: `
    <a mat-stroked-button class="w-full !border-[#0072a3] !text-[#0072a3]" [href]="href()" target="_blank" rel="noopener noreferrer">
      Storybook
      <mat-icon iconPositionEnd>open_in_new</mat-icon>
    </a>
  `,
})
export class StorybookLinkComponent {
  readonly href = input.required<string>();
}
