import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-upload-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './upload-demo-api-spec.component.html',
})
export class UploadDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
  readonly cssProperties = viewChild.required<ElementRef<HTMLElement>>('cssProperties');
}
