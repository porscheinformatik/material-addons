import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Example } from '../../components/example-viewer/example.class';
import { StepperComponent } from '../../example-components/stepper/stepper.component';
import { StepperValidationComponent } from '../../example-components/stepper-validation/stepper-validation.component';
import { StepperNavigationComponent } from '../../example-components/stepper-navigation/stepper-navigation.component';
import { StepperCompletionComponent } from '../../example-components/stepper-completion/stepper-completion.component';
import { StepperOptionsComponent } from '../../example-components/stepper-options/stepper-options.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { TextCodeComponent } from '../../components/text-code/text-code.component';
import { StepperDemoApiSpecComponent } from './stepper-demo-api-spec/stepper-demo-api-spec.component';

@Component({
  selector: 'app-stepper-demo',
  templateUrl: './stepper-demo.component.html',
  styleUrl: './stepper-demo.component.scss',
  imports: [TextCodeComponent, ExampleViewerComponent, StepperDemoApiSpecComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperDemoComponent {
  protected readonly basic = new Example(StepperComponent, 'stepper', 'Linear reactive forms');
  protected readonly validation = new Example(StepperValidationComponent, 'stepper-validation', 'Validation errors');
  protected readonly navigation = new Example(StepperNavigationComponent, 'stepper-navigation', 'Custom navigation');
  protected readonly completion = new Example(StepperCompletionComponent, 'stepper-completion', 'Completion and reset');
  protected readonly options = new Example(StepperOptionsComponent, 'stepper-options', 'Step options and template labels');
}
