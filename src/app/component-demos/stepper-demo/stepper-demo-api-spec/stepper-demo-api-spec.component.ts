import { ChangeDetectionStrategy, Component, ElementRef, viewChild } from '@angular/core';
import { PageSectionComponent } from '../../../components/page-section/page-section.component';

@Component({
  selector: 'app-stepper-demo-api-spec',
  imports: [PageSectionComponent],
  templateUrl: './stepper-demo-api-spec.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperDemoApiSpecComponent {
  readonly properties = viewChild.required<ElementRef<HTMLElement>>('properties');
  readonly events = viewChild.required<ElementRef<HTMLElement>>('events');
  readonly methods = viewChild.required<ElementRef<HTMLElement>>('methods');
  readonly cssProperties = viewChild.required<ElementRef<HTMLElement>>('cssProperties');
}
