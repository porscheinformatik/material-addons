import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-custom-navigation-stepper-example',
  imports: [StepComponent, StepperComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <mad-stepper nextButtonLabel="Request next" doneButtonLabel="Finish">
      <mad-step #details label="Details" [stepControl]="name" (onNext)="requestNext()" (onHeaderClick)="selectStep(details, 0)">
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput [formControl]="name" autocomplete="given-name" />
          <mat-error>Enter a name</mat-error>
        </mat-form-field>
      </mad-step>
      <mad-step #review label="Review" [stepControl]="confirmation" (onDone)="done()" (onHeaderClick)="selectStep(review, 1)">
        <p>Review the name: {{ name.value }}.</p>
      </mad-step>
    </mad-stepper>
    <p role="status">{{ status() }}</p>
    @if (awaitingConfirmation()) {
      <button matButton="outlined" type="button" (click)="continue()">Confirm and continue</button>
    }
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
export class CustomNavigationExample {
  protected readonly workflow = viewChild.required(StepperComponent);
  protected readonly name = new FormControl('Ada', { nonNullable: true, validators: Validators.required });
  protected readonly confirmation = new FormControl('Ready', { nonNullable: true });
  protected readonly awaitingConfirmation = signal(false);
  protected readonly status = signal('Next requests confirmation instead of advancing automatically.');

  protected requestNext(): void {
    this.awaitingConfirmation.set(this.name.valid);
    this.status.set(this.name.valid ? 'Confirm below to continue.' : 'Enter a name before continuing.');
  }

  protected continue(): void {
    this.workflow().next();
    this.awaitingConfirmation.set(false);
    this.status.set('Navigation was performed by the consumer.');
  }

  protected selectStep(step: StepComponent, index: number): void {
    step.select();
    this.awaitingConfirmation.set(false);
    this.status.set(`Header ${index + 1} was handled by the consumer.`);
  }

  protected done(): void {
    this.status.set('Done was handled by the consumer. The valid final panel is closed.');
  }
}
