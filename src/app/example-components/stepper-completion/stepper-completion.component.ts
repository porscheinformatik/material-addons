import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { StepComponent, StepperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-stepper-completion',
  imports: [StepComponent, StepperComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './stepper-completion.component.html',
  styleUrl: './stepper-completion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperCompletionComponent {
  protected readonly workflow = viewChild.required(StepperComponent);
  protected readonly name = new FormControl('Ada', { nonNullable: true, validators: Validators.required });
  protected readonly review = new FormControl('Ready', { nonNullable: true });
}
