import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-stepper-navigation',
  imports: [StepComponent, StepperComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './stepper-navigation.component.html',
  styleUrl: './stepper-navigation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperNavigationComponent {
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
