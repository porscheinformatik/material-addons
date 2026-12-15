import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-quick-list-demo-api-spec',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quick-list-demo-api-spec.component.html',
  styleUrl: './quick-list-demo-api-spec.component.scss',
})
export class QuickListDemoApiSpecComponent {
  protected readonly variants = [
    { selector: 'mad-quick-list', source: 'allItems', action: 'Separate labeled add button' },
    { selector: 'mad-quick-list-compact', source: 'allItems', action: 'Last-row add icon; labeled link when empty' },
    { selector: 'mad-reactive-form-quick-list', source: 'formArray', action: 'Separate labeled add button' },
    { selector: 'mad-reactive-form-quick-list-compact', source: 'formArray', action: 'Last-row add icon; labeled link when empty' },
  ];

  protected readonly properties = [
    {
      name: 'allItems',
      type: 'QuickListItem[]',
      defaultValue: '[]',
      appliesTo: 'Array variants',
      description: 'The original mutable array. Adding and removing rows changes this same array reference.',
    },
    {
      name: 'blankItem',
      type: 'any',
      defaultValue: '{}',
      appliesTo: 'Array variants',
      description: 'Shallow-cloned when adding an item. The new object receives a generated string id; nested values remain shared.',
    },
    {
      name: 'formArray',
      type: 'FormArray | undefined',
      defaultValue: 'undefined',
      appliesTo: 'Reactive variants',
      description:
        'Supply before rendering. Each row receives a control from this array; the consumer creates controls on addition requests.',
    },
    {
      name: 'addLabel',
      type: 'string',
      defaultValue: "'NOT SET'",
      appliesTo: 'All variants',
      description: 'Text on the regular add button or compact empty-state link. The compact last-row action remains an icon.',
    },
    {
      name: 'addPossible',
      type: 'boolean',
      defaultValue: 'true',
      appliesTo: 'All variants',
      description: 'Allows addition subject to maxItems. Bind to form validity when invalid rows should prevent another addition.',
    },
    {
      name: 'removePossible',
      type: 'boolean',
      defaultValue: 'true',
      appliesTo: 'All variants',
      description: 'Allows removal subject to minItems. When removal is unavailable, delete actions are hidden.',
    },
    {
      name: 'readonly',
      type: 'boolean | undefined',
      defaultValue: 'undefined',
      appliesTo: 'All variants',
      description: 'Hides list actions. It does not make projected fields readonly or block imperative mutation methods.',
    },
    {
      name: 'minItems',
      type: 'number | undefined',
      defaultValue: 'undefined',
      appliesTo: 'All variants',
      description:
        'Hides removal at the minimum. Seeds allItems during initialization, subject to add permissions and maxItems; never creates reactive controls.',
    },
    {
      name: 'maxItems',
      type: 'number | undefined',
      defaultValue: 'undefined',
      appliesTo: 'All variants',
      description: 'Disables addition when the current item/control count reaches the maximum.',
    },
  ];

  protected readonly events = [
    {
      name: 'added',
      array: 'Inserted item',
      reactive: 'null',
      description:
        'Synchronous. Array insertion happens before emission. For reactive lists this requests consumer-owned control creation.',
    },
    {
      name: 'removed',
      array: 'Removed item',
      reactive: 'null',
      description:
        'Synchronous after successful removal. Unknown array item references are ignored. Reactive form updates precede the event.',
    },
  ];
}
