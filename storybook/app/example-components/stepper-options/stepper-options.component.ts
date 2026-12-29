import { CdkStepLabel } from '@angular/cdk/stepper';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-stepper-options',
  imports: [StepComponent, StepperComponent, CdkStepLabel, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './stepper-options.component.html',
  styleUrl: './stepper-options.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperOptionsComponent {
  protected readonly note = new FormControl('', { nonNullable: true });
  protected readonly reference = new FormControl('ORDER-42', { nonNullable: true, validators: Validators.required });
  protected readonly review = new FormControl('Ready', { nonNullable: true });
}
