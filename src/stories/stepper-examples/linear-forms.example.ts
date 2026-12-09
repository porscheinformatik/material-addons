import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { StepComponent, StepperComponent as MadStepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-linear-forms-stepper-example',
  template: `
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step [stepControl]="personForm" label="Person" errorMessage="Enter your first and last name">
        <form [formGroup]="personForm" class="fields">
          <mat-form-field appearance="outline">
            <mat-label>First name</mat-label>
            <input matInput formControlName="firstName" autocomplete="given-name" />
            <mat-error>Enter a first name</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Last name</mat-label>
            <input matInput formControlName="lastName" autocomplete="family-name" />
            <mat-error>Enter a last name</mat-error>
          </mat-form-field>
        </form>
      </mad-step>
      <mad-step [stepControl]="contactForm" label="Contact information" errorMessage="Enter a valid email address">
        <form [formGroup]="contactForm">
          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
            <mat-error>Enter a valid email address</mat-error>
          </mat-form-field>
        </form>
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
      align-items: flex-start;
      gap: 1rem;
    }
  `,
  imports: [MadStepperComponent, StepComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinearFormsExample {
  protected readonly personForm = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: Validators.required }),
    lastName: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });
  protected readonly contactForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
}
