import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-file-preview-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './file-preview-demo-api-spec.component.html',
})
export class FilePreviewDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
  readonly cssProperties = viewChild.required<ElementRef<HTMLElement>>('cssProperties');
}
