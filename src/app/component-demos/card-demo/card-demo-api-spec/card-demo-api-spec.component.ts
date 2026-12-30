import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-card-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './card-demo-api-spec.component.html',
})
export class CardDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
}
