import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-numeric-field-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './numeric-field-demo-api-spec.component.html',
})
export class NumericFieldDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
  readonly forms = viewChild.required<ElementRef<HTMLElement>>('forms');
  readonly numericText = viewChild.required<ElementRef<HTMLElement>>('numericText');
  readonly locale = viewChild.required<ElementRef<HTMLElement>>('locale');
  readonly cssProperties = viewChild.required<ElementRef<HTMLElement>>('cssProperties');
}
