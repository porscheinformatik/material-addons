import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-stepper-playground',
  imports: [StepComponent, StepperComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mad-stepper [nextButtonLabel]="nextButtonLabel()" [doneButtonLabel]="doneButtonLabel()">
      <mad-step [label]="firstLabel()" [stepControl]="name" [errorMessage]="errorMessage()" [optional]="optional()" [editable]="editable()">
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput [formControl]="name" autocomplete="given-name" />
          <mat-error>Enter a name</mat-error>
        </mat-form-field>
      </mad-step>
      <mad-step [label]="secondLabel()" [stepControl]="review">
        <p>Review the name: {{ name.value }}.</p>
      </mad-step>
    </mad-stepper>
  `,
})
export class StepperPlayground {
  readonly nextButtonLabel = input('Next');
  readonly doneButtonLabel = input('Done');
  readonly firstLabel = input('Details');
  readonly secondLabel = input('Review');
  readonly errorMessage = input('Enter a name before continuing');
  readonly optional = input(false);
  readonly editable = input(true);
  protected readonly name = new FormControl('', { nonNullable: true, validators: Validators.required });
  protected readonly review = new FormControl('Ready', { nonNullable: true });
}
