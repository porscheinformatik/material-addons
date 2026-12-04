import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReadOnlyFormFieldWrapperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-read-only-reactive-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReadOnlyFormFieldWrapperComponent],
  templateUrl: './read-only-reactive-form.component.html',
  styleUrl: './read-only-reactive-form.component.scss',
})
export class ReadOnlyReactiveFormComponent {
  protected readonly form = new FormGroup({
    name: new FormControl('Anna', { nonNullable: true }),
  });
  protected readonly readOnly = signal(true);
}
