import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-mad-buttons-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './mad-buttons-demo-api-spec.component.html',
})
export class MadButtonsDemoApiSpecComponent {
  readonly buttonComponents = viewChild.required<ElementRef<HTMLElement>>('buttonComponents');
  readonly directive = viewChild.required<ElementRef<HTMLElement>>('directive');
  readonly buttonGroup = viewChild.required<ElementRef<HTMLElement>>('buttonGroup');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
}
