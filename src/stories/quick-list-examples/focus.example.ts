import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PrimaryButtonComponent, QuickListCompactComponent } from '@porscheinformatik/material-addons';

const availabilityOptions = [
  { value: 'disabled', label: 'Disabled reference' },
  { value: 'hidden-input', label: 'Hidden input' },
  { value: 'hidden-container', label: 'Hidden reference section' },
  { value: 'visibility-hidden', label: 'Invisible reference section' },
  { value: 'disabled-fieldset', label: 'Disabled reference group' },
  { value: 'inert', label: 'Inert reference group' },
  { value: 'anchor', label: 'Reference link without a destination' },
  { value: 'no-target', label: 'No usable field' },
  { value: 'available', label: 'Available reference' },
  { value: 'negative-tabindex', label: 'Reference excluded from Tab order' },
] as const;

@Component({
  selector: 'app-quick-list-focus-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, PrimaryButtonComponent, QuickListCompactComponent],
  template: `
    <label>
      Reference availability
      <select [value]="availability()" (change)="changeAvailability($event)">
        @for (option of options; track option.value) {
          <option [value]="option.value">{{ option.label }}</option>
        }
      </select>
    </label>
    <p>Import a person to add a consumer-owned row. Focus moves to the first usable field in that row.</p>
    <mad-quick-list-compact [allItems]="people()" [addPossible]="false" [removePossible]="false" addLabel="Add person">
      <label>Imported people</label>
      <ng-template let-person>
        <fieldset class="person-fields" [disabled]="availability() === 'no-target'">
          <fieldset
            class="reference"
            [disabled]="availability() === 'disabled-fieldset'"
            [inert]="availability() === 'inert'"
            [style.display]="availability() === 'hidden-container' ? 'none' : null"
            [style.visibility]="availability() === 'visibility-hidden' ? 'hidden' : null"
          >
            @if (availability() === 'hidden-input') {
              <input type="hidden" [value]="person.id" />
            } @else if (availability() === 'anchor') {
              <a>Reference {{ person.id }}</a>
            } @else {
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Reference</mat-label>
                <input
                  matInput
                  [value]="person.id"
                  readonly
                  [disabled]="availability() === 'disabled'"
                  [attr.tabindex]="availability() === 'negative-tabindex' ? -1 : null"
                />
              </mat-form-field>
            }
          </fieldset>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Name</mat-label>
            <input matInput [(ngModel)]="person.name" [name]="person.id" />
          </mat-form-field>
        </fieldset>
      </ng-template>
    </mad-quick-list-compact>
    <mad-primary-button type="button" (click)="importPerson()">Import person</mad-primary-button>
    <p>Rows: {{ people().length }}</p>
  `,
  styles: `
    .person-fields {
      display: flex;
      align-items: flex-start;
      gap: 24px;
    }

    fieldset {
      border: 0;
      margin: 0;
      padding: 0;
      min-inline-size: 0;
    }
  `,
})
export class QuickListFocusExample {
  protected readonly options = availabilityOptions;
  protected readonly availability = signal<(typeof availabilityOptions)[number]['value']>('disabled');
  protected readonly people = signal([{ id: 'person-1', name: 'Ada' }]);
  private nextId = 2;

  protected changeAvailability(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      const selected = this.options.find((option) => option.value === target.value);
      if (selected) {
        this.availability.set(selected.value);
        this.people.set([]);
      }
    }
  }

  protected importPerson(): void {
    this.people.update((people) => [...people, { id: `person-${this.nextId++}`, name: '' }]);
  }
}
