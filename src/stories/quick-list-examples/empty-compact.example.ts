import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { QuickListCompactComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-quick-list-empty-compact-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, QuickListCompactComponent],
  template: `
    <mad-quick-list-compact [allItems]="people" [blankItem]="blankPerson" addLabel="Add person">
      <label>People</label>
      <ng-template let-person>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Name</mat-label>
          <input matInput [(ngModel)]="person.name" [name]="person.id" />
        </mat-form-field>
      </ng-template>
    </mad-quick-list-compact>
  `,
})
export class QuickListEmptyCompactExample {
  protected readonly people: { id: string; name: string }[] = [];
  protected readonly blankPerson = { name: '' };
}
