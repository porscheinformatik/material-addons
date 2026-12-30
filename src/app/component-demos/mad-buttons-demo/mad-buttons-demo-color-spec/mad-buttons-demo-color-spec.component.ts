import { Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-mad-buttons-demo-color-spec',
  imports: [PageSectionComponent],
  templateUrl: './mad-buttons-demo-color-spec.component.html',
})
export class MadButtonsDemoColorSpecComponent {
  readonly variantColors = viewChild.required<ElementRef<HTMLElement>>('variantColors');
  readonly cssProperties = viewChild.required<ElementRef<HTMLElement>>('cssProperties');
}
