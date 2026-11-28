import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReadOnlyFormFieldWrapperComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-readonly-reactive-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReadOnlyFormFieldWrapperComponent],
  providers: [{ provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } }],
  template: `
    <form [formGroup]="form">
      <mad-readonly-form-field-wrapper [readonly]="readOnly()">
        <mat-form-field>
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" />
        </mat-form-field>
      </mad-readonly-form-field-wrapper>
      <button mat-stroked-button type="button" (click)="readOnly.set(!readOnly())">
        {{ readOnly() ? 'Edit name' : 'Show read-only' }}
      </button>
    </form>
  `,
})
export class ReadonlyReactiveFormExample {
  protected readonly form = new FormGroup({
    name: new FormControl('Anna', { nonNullable: true }),
  });
  protected readonly readOnly = signal(true);
}
