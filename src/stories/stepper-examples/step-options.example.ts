import { CdkStepLabel } from '@angular/cdk/stepper';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-step-options-stepper-example',
  imports: [StepComponent, StepperComponent, CdkStepLabel, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <p>The note is optional. The reference step cannot be reopened after leaving it because editable is false.</p>
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step label="Delivery note (optional)" [stepControl]="note" [optional]="true">
        <ng-template cdkStepLabel><strong>Delivery note</strong> — optional</ng-template>
        <mat-form-field appearance="outline">
          <mat-label>Delivery note</mat-label>
          <textarea matInput [formControl]="note" rows="3"></textarea>
        </mat-form-field>
      </mad-step>
      <mad-step
        label="Reference (not editable after leaving)"
        [stepControl]="reference"
        [editable]="false"
        errorMessage="Enter a reference"
      >
        <mat-form-field appearance="outline">
          <mat-label>Reference</mat-label>
          <input matInput [formControl]="reference" />
          <mat-error>Enter a reference</mat-error>
        </mat-form-field>
      </mad-step>
      <mad-step label="Review" [stepControl]="review">
        <p>Reference: {{ reference.value }}</p>
        <p class="note">Delivery note: {{ note.value || 'None' }}</p>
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

    .note {
      white-space: pre-wrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepOptionsExample {
  protected readonly note = new FormControl('', { nonNullable: true });
  protected readonly reference = new FormControl('ORDER-42', { nonNullable: true, validators: Validators.required });
  protected readonly review = new FormControl('Ready', { nonNullable: true });
}
