import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PrimaryButtonComponent, QuickListComponent, QuickListItem } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-quick-list-array-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, PrimaryButtonComponent, QuickListComponent],
  template: `
    <form (ngSubmit)="lastAction = 'Saved people.'">
      <mad-quick-list
        [allItems]="people"
        [blankItem]="blankPerson"
        addLabel="Add person"
        (added)="onAdded($event)"
        (removed)="onRemoved($event)"
      >
        <label>People</label>
        <ng-template let-person>
          <div class="person-fields">
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>First name</mat-label>
              <input matInput [(ngModel)]="person.firstName" [name]="'first-name-' + person.id" />
            </mat-form-field>
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>Last name</mat-label>
              <input matInput [(ngModel)]="person.lastName" [name]="'last-name-' + person.id" />
            </mat-form-field>
          </div>
        </ng-template>
      </mad-quick-list>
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
export class QuickListArrayExample {
  protected readonly people = [{ id: 'person-1', firstName: 'Ada', lastName: 'Lovelace' }];
  protected readonly blankPerson = { firstName: '', lastName: '' };
  protected lastAction = 'No list actions yet.';

  protected onAdded(item: QuickListItem | null): void {
    if (item !== null) {
      this.lastAction = 'Added person.';
    }
  }

  protected onRemoved(item: QuickListItem | null): void {
    if (item !== null) {
      this.lastAction = 'Removed person.';
    }
  }
}
