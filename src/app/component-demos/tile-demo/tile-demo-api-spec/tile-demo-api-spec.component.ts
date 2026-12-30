import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-tile-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './tile-demo-api-spec.component.html',
})
export class TileDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
  readonly cssProperties = viewChild.required<ElementRef<HTMLElement>>('cssProperties');
}
