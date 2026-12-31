import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { Example } from '../../components/example-viewer/example.class';
import { StepperComponent } from '../../example-components/stepper/stepper.component';
import { StepperValidationComponent } from '../../example-components/stepper-validation/stepper-validation.component';
import { StepperNavigationComponent } from '../../example-components/stepper-navigation/stepper-navigation.component';
import { StepperCompletionComponent } from '../../example-components/stepper-completion/stepper-completion.component';
import { StepperOptionsComponent } from '../../example-components/stepper-options/stepper-options.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { StepperDemoApiSpecComponent } from './stepper-demo-api-spec/stepper-demo-api-spec.component';

@Component({
  selector: 'app-stepper-demo',
  templateUrl: './stepper-demo.component.html',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StepperDemoApiSpecComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperDemoComponent {
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { StepperComponent, StepComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">', copyTitle: 'Copy stepper selector' },
    { code: '<mad-step [stepControl]="form" label="Details">', copyTitle: 'Copy step selector' },
  ];
  protected readonly basic = new Example(StepperComponent, 'stepper', 'Linear reactive forms');
  protected readonly validation = new Example(StepperValidationComponent, 'stepper-validation', 'Validation errors');
  protected readonly navigation = new Example(StepperNavigationComponent, 'stepper-navigation', 'Custom navigation');
  protected readonly completion = new Example(StepperCompletionComponent, 'stepper-completion', 'Completion and reset');
  protected readonly options = new Example(StepperOptionsComponent, 'stepper-options', 'Step options and template labels');
}
