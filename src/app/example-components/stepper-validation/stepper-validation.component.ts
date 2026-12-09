import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-stepper-validation',
  imports: [StepComponent, StepperComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './stepper-validation.component.html',
  styleUrl: './stepper-validation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperValidationComponent {
  protected readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly confirmation = new FormControl('Ready', { nonNullable: true });

  constructor() {
    // Start with a visible error so the example demonstrates its named state.
    this.email.markAsTouched();
  }
}
