import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-action-button-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './action-button-demo-api-spec.component.html',
})
export class ActionButtonDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
}
