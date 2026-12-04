import { Component } from '@angular/core';
import { ReadOnlyFieldComponent } from '../../example-components/read-only-field/read-only-field.component';
import { Example } from '../../components/example-viewer/example.class';
import { ReadOnlyFieldWrapperComponent } from '../../example-components/read-only-field-wrapper/read-only-field-wrapper.component';
import { ReadOnlyFieldErrorComponent } from '../../example-components/read-only-field-error/read-only-field-error.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { TextCodeComponent } from '../../components/text-code/text-code.component';
import { ReadOnlyReactiveFormComponent } from '../../example-components/read-only-reactive-form/read-only-reactive-form.component';
import { ReadOnlyDemoApiSpecComponent } from './read-only-demo-api-spec/read-only-demo-api-spec.component';

@Component({
  selector: 'app-read-only-demo',
  templateUrl: './read-only-demo.component.html',
  styleUrls: ['./read-only-demo.component.scss'],
  imports: [ExampleViewerComponent, ReadOnlyDemoApiSpecComponent, TextCodeComponent],
})
export class ReadOnlyDemoComponent {
  protected readonly readOnlyFormFieldComponent = new Example(ReadOnlyFieldComponent, 'read-only-field', 'Read-only values');
  protected readonly readOnlyFormFieldErrorComponent = new Example(ReadOnlyFieldErrorComponent, 'read-only-field-error', 'Error message');
  protected readonly reactiveFormExample = new Example(ReadOnlyReactiveFormComponent, 'read-only-reactive-form', 'Reactive form');
  protected readonly readOnlyFormFieldWrapperComponent = new Example(
    ReadOnlyFieldWrapperComponent,
    'read-only-field-wrapper',
    'Template-driven form',
  );
}
