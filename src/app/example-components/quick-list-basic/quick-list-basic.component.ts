import { Component } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ButtonModule, QuickListItem, QuickListModule, ReadOnlyFormFieldModule } from '@porscheinformatik/material-addons';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';

interface QuickListDemoItem extends QuickListItem {
  firstName?: string | null;
  lastName?: string | null;
}

@Component({
  selector: 'app-quick-list-basic',
  templateUrl: './quick-list-basic.component.html',
  styleUrls: ['./quick-list-basic.component.scss'],
  imports: [MatCheckboxModule, FormsModule, QuickListModule, ReadOnlyFormFieldModule, MatFormFieldModule, MatInputModule, ButtonModule],
})
export class QuickListBasicComponent {
  items: QuickListDemoItem[] = [{ id: '1', firstName: null, lastName: null }];
  textIsEditable = true;
  addPossible = true;
  removePossible = true;

  // eslint-disable-next-line
  onItemAdded(item: QuickListItem | null): void {
    // updated items will be available in this.items
  }

  // eslint-disable-next-line
  onItemRemoved(item: QuickListItem | null): void {
    // updated items will be available in this.items
  }
}
