import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-validation-stepper-example',
  imports: [StepComponent, StepperComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <p>The field starts touched to demonstrate validation. Enter a valid email address to continue.</p>
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step label="Email" [stepControl]="email" errorMessage="Enter a valid email address before continuing">
        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput type="email" [formControl]="email" autocomplete="email" />
          <mat-error>Enter a valid email address</mat-error>
        </mat-form-field>
      </mad-step>
      <mad-step label="Confirmation" [stepControl]="confirmation">
        <p>Your email address is {{ email.value }}.</p>
      </mad-step>
    </mad-stepper>
  `,
  styles: `
    :host {
      display: block;
    }

    .fields {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ValidationExample {
  protected readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly confirmation = new FormControl('Ready', { nonNullable: true });

  constructor() {
    // Start with a visible error so the example demonstrates its named state.
    this.email.markAsTouched();
  }
}
