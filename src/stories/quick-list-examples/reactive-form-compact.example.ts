import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PrimaryButtonComponent, ReactiveFormQuickListCompactComponent } from '@porscheinformatik/material-addons';

type PersonForm = FormGroup<{ firstName: FormControl<string>; lastName: FormControl<string> }>;

@Component({
  selector: 'app-quick-list-reactive-form-compact-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, PrimaryButtonComponent, ReactiveFormQuickListCompactComponent],
  template: `
    <form [formGroup]="form" (ngSubmit)="lastAction = 'Saved people.'">
      <mad-reactive-form-quick-list-compact
        [formArray]="people"
        [addPossible]="people.valid"
        [minItems]="1"
        [maxItems]="5"
        addLabel="Add person"
        (added)="addPerson()"
        (removed)="lastAction = 'Removed a control.'"
      >
        <label>People</label>
        <ng-template let-person>
          <div [formGroup]="person" class="person-fields">
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>First name</mat-label>
              <input matInput formControlName="firstName" />
            </mat-form-field>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>Last name</mat-label>
              <input matInput formControlName="lastName" required />
              <mat-error>Enter a last name.</mat-error>
            </mat-form-field>
          </div>
        </ng-template>
      </mad-reactive-form-quick-list-compact>
      <mad-primary-button type="submit">Save people</mad-primary-button>
    </form>
    <p>Rows: {{ people.length }}</p>
    <output data-testid="quick-list-event" aria-live="polite">{{ lastAction }}</output>
  `,
  styles: `
    .person-fields {
      display: flex;
      align-items: flex-start;
      gap: 24px;
    }
  `,
})
export class QuickListReactiveFormCompactExample {
  protected readonly form = new FormGroup({ people: new FormArray<PersonForm>([this.createPerson('Ada', 'Lovelace')]) });
  protected lastAction = 'No list actions yet.';

  protected get people(): FormArray<PersonForm> {
    return this.form.controls.people;
  }

  protected addPerson(): void {
    this.people.push(this.createPerson());
    this.lastAction = 'Added a control.';
  }

  private createPerson(firstName = '', lastName = ''): PersonForm {
    return new FormGroup({
      firstName: new FormControl(firstName, { nonNullable: true }),
      lastName: new FormControl(lastName, { nonNullable: true, validators: (control) => Validators.required(control) }),
    });
  }
}
