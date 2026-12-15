import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { QuickListComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-quick-list-actions-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, QuickListComponent],
  template: `
    <mad-quick-list [allItems]="people" [addPossible]="false" [removePossible]="false" addLabel="Add person">
      <label>People</label>
      <ng-template let-person>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Name</mat-label>
          <input matInput [(ngModel)]="person.name" [name]="person.id" />
        </mat-form-field>
      </ng-template>
    </mad-quick-list>
  `,
})
export class QuickListActionsDisabledExample {
  protected readonly people = [{ id: 'person-1', name: 'Ada Lovelace' }];
}
