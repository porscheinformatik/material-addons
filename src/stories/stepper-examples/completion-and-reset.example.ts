import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-completion-and-reset-stepper-example',
  imports: [StepComponent, StepperComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <p>
      Complete both steps to collapse the last panel. Click its header to reopen it. Reset restores the initial non-nullable form values.
    </p>
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Complete">
      <mad-step label="Details" [stepControl]="name" errorMessage="Enter a name">
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput [formControl]="name" autocomplete="given-name" />
          <mat-error>Enter a name</mat-error>
        </mat-form-field>
      </mad-step>
      <mad-step label="Review" [stepControl]="review">
        <p>Ready to complete the workflow for {{ name.value }}.</p>
      </mad-step>
    </mad-stepper>
    <button matButton="outlined" type="button" (click)="workflow().reset()">Reset workflow</button>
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
export class CompletionAndResetExample {
  protected readonly workflow = viewChild.required(StepperComponent);
  protected readonly name = new FormControl('Ada', { nonNullable: true, validators: Validators.required });
  protected readonly review = new FormControl('Ready', { nonNullable: true });
}
