import { Component } from '@angular/core';

@Component({
  selector: 'app-content-navigation',
  host: { class: 'block mt-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start' },
  template: `
    <nav>
      <h2 class="!m-0 !text-xl !leading-6 !font-normal">Content</h2>
      <ul class="mt-2 list-disc pl-5 text-sm text-(--demo-accent) [&_button]:cursor-pointer [&_button]:py-2 [&_button]:text-left">
        <ng-content select="li"></ng-content>
      </ul>
      <ng-content></ng-content>
    </nav>
  `,
})
export class ContentNavigationComponent {}
