import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { QuickListComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-quick-list-readonly-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, QuickListComponent],
  template: `
    <mad-quick-list [allItems]="people" [readonly]="true" addLabel="Add person">
      <label>People</label>
      <ng-template let-person>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Name</mat-label>
          <input matInput [ngModel]="person.name" readonly />
        </mat-form-field>
      </ng-template>
    </mad-quick-list>
  `,
})
export class QuickListReadonlyExample {
  protected readonly people = [
    { id: 'person-1', name: 'Ada Lovelace' },
    { id: 'person-2', name: 'Grace Hopper' },
  ];
}
