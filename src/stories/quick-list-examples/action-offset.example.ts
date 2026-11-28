import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { QuickListComponent, QuickListCompactComponent } from '@porscheinformatik/material-addons';

@Component({
  selector: 'app-quick-list-action-offset-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, QuickListComponent, QuickListCompactComponent],
  template: `
    <p>The custom list uses a 36px control and a 6px action offset. The neighboring list keeps the standard size.</p>
    <mad-quick-list class="custom-fields" [allItems]="customPeople" [blankItem]="blankPerson" addLabel="Add custom person">
      <label>Custom field height</label>
      <ng-template let-person>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Custom name</mat-label>
          <input matInput [(ngModel)]="person.name" [name]="person.id" required />
          <mat-hint>Use the person's full name. Longer help text wraps below the control.</mat-hint>
          <mat-error>
            Enter the person's full name before saving this row. Use the name as it appears on their contact record so other team members
            can identify them.
          </mat-error>
        </mat-form-field>
      </ng-template>
    </mad-quick-list>
    <mad-quick-list-compact [allItems]="standardPeople" [blankItem]="blankPerson" addLabel="Add standard person">
      <label>Standard field height</label>
      <ng-template let-person>
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Standard name</mat-label>
          <input matInput [(ngModel)]="person.name" [name]="person.id" />
        </mat-form-field>
      </ng-template>
    </mad-quick-list-compact>
  `,
  styleUrl: './action-offset.example.scss',
})
export class QuickListActionOffsetExample {
  protected readonly customPeople = [{ id: 'custom-1', name: 'Ada Lovelace' }];
  protected readonly standardPeople = [{ id: 'standard-1', name: 'Grace Hopper' }];
  protected readonly blankPerson = { name: '' };
}
