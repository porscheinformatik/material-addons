import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-section',
  template: `
    <section class="flex flex-col gap-4 border-b border-(--demo-border) pb-10">
      <h2 class="!m-0 !text-[22px] !leading-7 !font-normal">{{ title() }}</h2>
      <ng-content></ng-content>
    </section>
  `,
  host: { class: 'block' },
})
export class PageSectionComponent {
  readonly title = input.required<string>();
}
