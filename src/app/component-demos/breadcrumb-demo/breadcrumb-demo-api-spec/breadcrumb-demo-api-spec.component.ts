import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-breadcrumb-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './breadcrumb-demo-api-spec.component.html',
})
export class BreadcrumbDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly breadcrumbItem = viewChild.required<ElementRef<HTMLElement>>('breadcrumbItem');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
  readonly cssProperties = viewChild.required<ElementRef<HTMLElement>>('cssProperties');
}
