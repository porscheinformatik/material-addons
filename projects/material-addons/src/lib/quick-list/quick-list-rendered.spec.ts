import { ChangeDetectionStrategy, Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  FormArray,
  FormControl,
  FormGroup,
  FormGroupDirective,
  FormsModule,
  NgForm,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { BaseQuickListComponent, QuickListItem } from './base-quick-list.component';
import {
  QuickListComponent,
  QuickListCompactComponent,
  ReactiveFormQuickListComponent,
  ReactiveFormQuickListCompactComponent,
} from './quick-list';
import { QuickListModule } from './quick-list.module';
import { InteractivityChecker } from '@angular/cdk/a11y';

interface Item extends QuickListItem {
  name: string;
  nested?: { value: string };
}

type RowGroup = FormGroup<{ name: FormControl<string> }>;

function group(name: string, disabled = false): RowGroup {
  return new FormGroup({
    name: new FormControl({ value: name, disabled }, { nonNullable: true, validators: (control) => Validators.required(control) }),
  });
}

const variants = [
  { component: QuickListComponent, selector: 'mad-quick-list', reactive: false, compact: false },
  { component: QuickListCompactComponent, selector: 'mad-quick-list-compact', reactive: false, compact: true },
  { component: ReactiveFormQuickListComponent, selector: 'mad-reactive-form-quick-list', reactive: true, compact: false },
  { component: ReactiveFormQuickListCompactComponent, selector: 'mad-reactive-form-quick-list-compact', reactive: true, compact: true },
];

type Variant = (typeof variants)[number];

class HostState {
  items: Item[] = [
    { id: 'one', name: 'First' },
    { id: 'two', name: 'Second' },
  ];
  blank: Item = { id: 'blank', name: 'Blank', nested: { value: 'shared' } };
  array = new FormArray([group('First'), group('Second')]);
  parent = new FormGroup({ rows: this.array });
  label = 'Names';
  addLabel = 'Add name';
  readonly = false;
  addPossible = true;
  removePossible = true;
  minItems: number | null | undefined;
  maxItems: number | null | undefined;
  additions: (QuickListItem | null)[] = [];
  removals: (QuickListItem | null)[] = [];
  submissions = 0;
  onAdded: (item: QuickListItem | null) => void = (item) => this.additions.push(item);
  onRemoved: (item: QuickListItem | null) => void = (item) => this.removals.push(item);
}

function hostType(variant: Variant, viaModule = false): Type<HostState> {
  const row = variant.reactive
    ? '<div [formGroup]="item"><input data-testid="name" formControlName="name" /></div>'
    : '<span data-testid="identity">{{ item.id }}:{{ item.name }}</span><input data-testid="name" [name]="item.id" [(ngModel)]="item.name" />';
  const list = `<${variant.selector}
    [allItems]="items" ${variant.reactive ? '[formArray]="array"' : ''} [blankItem]="blank" [addLabel]="addLabel"
    [addPossible]="addPossible" [removePossible]="removePossible" [readonly]="readonly"
    [minItems]="minItems" [maxItems]="maxItems" (added)="onAdded($event)" (removed)="onRemoved($event)">
    <label>{{ label }}</label><ng-template let-item>${row}</ng-template>
  </${variant.selector}>`;

  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, ...(viaModule ? [QuickListModule] : [variant.component])],
    template: `
      <form ${variant.reactive ? '[formGroup]="parent"' : ''} (ngSubmit)="submissions = submissions + 1">
        ${list}
        <button type="submit" data-testid="submit-form">Save names</button>
      </form>
    `,
  })
  class RenderedHost extends HostState {}

  return RenderedHost;
}

async function render(variant: Variant, initial: Partial<HostState> = {}, viaModule = false) {
  const host = hostType(variant, viaModule);
  await TestBed.configureTestingModule({ imports: [host] }).compileComponents();
  // Keep event-order tests independent of jsdom's missing layout geometry.
  jest.spyOn(TestBed.inject(InteractivityChecker), 'isFocusable').mockReturnValue(true);
  const fixture = TestBed.createComponent(host);
  Object.assign(fixture.componentInstance, initial);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const list = fixture.debugElement.query(By.directive(variant.component)).componentInstance as BaseQuickListComponent<QuickListItem>;
  return { fixture, host: fixture.componentInstance, list };
}

function rows(fixture: ComponentFixture<HostState>): HTMLElement[] {
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.quick-list-row'));
}

function buttons(fixture: ComponentFixture<HostState>, action: string): HTMLButtonElement[] {
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(`[data-cy="${action}"] button`));
}

function addButton(fixture: ComponentFixture<HostState>): HTMLButtonElement {
  return [...buttons(fixture, 'add-item-button'), ...buttons(fixture, 'add-first-item-button')][0];
}

function inputs(fixture: ComponentFixture<HostState>): HTMLInputElement[] {
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('[data-testid="name"]'));
}

describe('Quick List rendered consumer contracts', () => {
  afterEach(() => jest.restoreAllMocks());
  describe.each(variants)('$selector', (variant) => {
    it('projects its label and implicit item/control through a standalone import', async () => {
      const { fixture, host, list } = await render(variant);
      expect((fixture.nativeElement as HTMLElement).querySelector('h3 label')?.textContent).toBe('Names');
      expect(inputs(fixture).map((input) => input.value)).toEqual(['First', 'Second']);
      expect(list.itemRows.length).toBe(2);
      expect(list.itemTemplate).toBeDefined();
      if (variant.component === QuickListCompactComponent) {
        expect(rows(fixture).every((row) => row.classList.contains('flex-container'))).toBe(true);
      }
      host.label = 'Updated names';
      host.addLabel = 'Another name';
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('h3 label')?.textContent).toBe('Updated names');
      if (!variant.compact) {
        expect(addButton(fixture).textContent).toContain('Another name');
      }
    });

    it('renders the same consumer bindings through QuickListModule', async () => {
      const { fixture } = await render(variant, {}, true);
      expect(inputs(fixture).map((input) => input.value)).toEqual(['First', 'Second']);
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(2);
      expect(addButton(fixture).disabled).toBe(false);
    });

    it('keeps regular actions outside rows and compact add on the last row or empty state', async () => {
      const { fixture, host } = await render(variant);
      expect(buttons(fixture, 'add-item-button')).toHaveLength(1);
      expect(addButton(fixture).closest('.quick-list-row')).toBe(variant.compact ? rows(fixture)[1] : null);
      if (variant.reactive) {
        host.array.clear();
      } else {
        host.items.splice(0);
      }
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(0);
      expect(buttons(fixture, 'add-first-item-button')).toHaveLength(variant.compact ? 1 : 0);
      expect(addButton(fixture).textContent).toContain('Add name');
      expect(addButton(fixture).disabled).toBe(false);
    });

    it('updates readonly and permission visibility through parent bindings', async () => {
      const { fixture, host } = await render(variant);
      host.addPossible = false;
      host.removePossible = false;
      fixture.detectChanges();
      expect(addButton(fixture).disabled).toBe(true);
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(0);
      host.addPossible = true;
      host.removePossible = true;
      host.readonly = true;
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(2);
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(0);
      expect(addButton(fixture)).toBeUndefined();
      host.readonly = false;
      fixture.detectChanges();
      expect(addButton(fixture).disabled).toBe(false);
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(2);
    });

    it('preserves truthy, zero, negative and null limits without normalizing them', async () => {
      const { fixture, host, list } = await render(variant);
      const canAdd = () => (variant.reactive ? list.isAddReactiveAllowed() : list.isAddAllowed());
      const canDelete = () => (variant.reactive ? list.isDeleteReactiveAllowed() : list.isDeleteAllowed());
      for (const [limit, add, remove] of [
        [2, false, false],
        [3, true, false],
        [1, false, true],
        [0, true, true],
        [-1, false, true],
        [null, true, true],
        [undefined, true, true],
      ] as const) {
        host.maxItems = limit;
        host.minItems = limit;
        fixture.detectChanges();
        expect(canAdd()).toBe(add);
        expect(canDelete()).toBe(remove);
        expect(addButton(fixture).disabled).toBe(!add);
        expect(buttons(fixture, 'delete-item-button')).toHaveLength(remove ? 2 : 0);
      }
      // Changing the minimum after initialization never creates rows.
      expect(rows(fixture)).toHaveLength(2);
      expect(host.items).toHaveLength(2);
      expect(host.array.length).toBe(2);
    });

    it('wires native add/remove actions to synchronous consumer outputs', async () => {
      const { fixture, host } = await render(variant);
      if (variant.reactive) {
        host.onAdded = (payload) => {
          host.additions.push(payload);
          host.array.push(group('Created by parent'));
        };
      }
      expect(addButton(fixture).type).toBe('button');
      addButton(fixture).click();
      expect(host.additions).toHaveLength(1);
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(3);
      const added = variant.reactive ? null : host.items[2];
      expect(host.additions[0]).toBe(added);
      const remove = buttons(fixture, 'delete-item-button')[2];
      expect(remove.type).toBe('button');
      remove.click();
      expect(host.removals).toEqual([added]);
      expect(host.removals[0]).toBe(added);
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(2);
    });

    it('does not submit the parent form through list actions but allows explicit submission', async () => {
      const { fixture, host } = await render(variant);
      const form = variant.reactive
        ? fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective)
        : fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
      if (variant.reactive) {
        host.onAdded = (payload) => {
          host.additions.push(payload);
          host.array.push(group('Created by parent'));
        };
      }

      addButton(fixture).click();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(rows(fixture)).toHaveLength(3);
      expect(host.submissions).toBe(0);
      expect(form.submitted).toBe(false);

      for (let count = 3; count > 0; count--) {
        buttons(fixture, 'delete-item-button')[0].click();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(rows(fixture)).toHaveLength(count - 1);
        expect(host.submissions).toBe(0);
        expect(form.submitted).toBe(false);
      }

      addButton(fixture).click();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(rows(fixture)).toHaveLength(1);
      expect(host.additions).toHaveLength(2);
      expect(host.removals).toHaveLength(3);
      expect(host.submissions).toBe(0);
      expect(form.submitted).toBe(false);

      host.addPossible = false;
      fixture.detectChanges();
      expect(addButton(fixture).disabled).toBe(true);
      addButton(fixture).click();
      expect(host.additions).toHaveLength(2);
      expect(host.submissions).toBe(0);
      expect(form.submitted).toBe(false);

      const submit = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('[data-testid="submit-form"]');
      submit.click();
      expect(host.submissions).toBe(1);
      expect(form.submitted).toBe(true);
    });

    it('pads only the inherited array on initialization without addition events', async () => {
      const items: Item[] = [];
      const array = new FormArray<RowGroup>([]);
      const focus = jest.spyOn(HTMLElement.prototype, 'focus');
      const { fixture, host } = await render(variant, { items, array, parent: new FormGroup({ rows: array }), minItems: 3 });
      expect(items).toHaveLength(3);
      expect(host.additions).toEqual([]);
      expect(array.length).toBe(0);
      expect(rows(fixture)).toHaveLength(variant.reactive ? 0 : 3);
      expect(focus).not.toHaveBeenCalled();
      host.minItems = 4;
      fixture.detectChanges();
      expect(items).toHaveLength(3);
    });
  });

  describe.each(variants.filter((variant) => !variant.reactive))('$selector array ownership', (variant) => {
    it('mutates the supplied array and synchronously emits the inserted shallow clone then removed object', async () => {
      const { fixture, host, list } = await render(variant);
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      const original = host.items;
      const events: string[] = [];
      const focus = jest.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {
        events.push('focus');
      });
      host.onAdded = (item) => {
        expect(host.items).toBe(original);
        expect(item).toBe(original[2]);
        expect(rows(fixture)).toHaveLength(3);
        events.push('added');
      };
      host.onRemoved = (item) => {
        expect(item).toBe(inserted);
        expect(original).not.toContain(item);
        events.push('removed');
      };
      list.addItem();
      events.push('after add');
      const inserted = original[2];
      expect(inserted).not.toBe(host.blank);
      expect(inserted.name).toBe('Blank');
      expect(inserted.nested).toBe(host.blank.nested);
      expect(typeof inserted.id).toBe('string');
      expect(inserted.id).toBe('i');
      expect(host.blank.id).toBe('blank');
      list.removeItem(inserted);
      events.push('after remove');
      fixture.detectChanges();
      expect(events).toEqual(['focus', 'added', 'after add', 'removed', 'after remove']);
      expect(focus).toHaveBeenCalledTimes(1);
      expect(original).toHaveLength(2);
      expect(rows(fixture)).toHaveLength(2);
    });

    it('checks mutable arrays and tracks object identity across external changes and replacement', async () => {
      const { fixture, host } = await render(variant, { maxItems: 3, minItems: 1 });
      const first = host.items[0];
      const firstRow = rows(fixture)[0];
      host.items.push({ id: 'three', name: 'Third' });
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(3);
      expect(addButton(fixture).disabled).toBe(true);
      host.items.splice(1, 1);
      fixture.detectChanges();
      expect(rows(fixture)[0]).toBe(firstRow);
      expect(addButton(fixture).disabled).toBe(false);
      host.items.reverse();
      fixture.detectChanges();
      expect(rows(fixture)[1]).toBe(firstRow);
      host.items = [first];
      fixture.detectChanges();
      expect(rows(fixture)[0]).toBe(firstRow);
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(0);
      // A replacement object with the same id is a new row.
      host.items = [{ ...first }];
      fixture.detectChanges();
      expect(rows(fixture)[0]).not.toBe(firstRow);
      expect(host.additions).toEqual([]);
      expect(host.removals).toEqual([]);
    });

    it.each(['missing', 'equal-looking'] as const)('ignores %s array items without changing rows or emitting', async (kind) => {
      const { fixture, host, list } = await render(variant);
      const original = host.items;
      const originalItems = [...original];
      const originalRows = rows(fixture);
      const item = kind === 'missing' ? { id: 'unknown', name: 'Unknown' } : { ...original[0] };
      list.removeItem(item);
      fixture.detectChanges();
      expect(host.items).toBe(original);
      expect(host.items).toEqual(originalItems);
      expect(rows(fixture)).toEqual(originalRows);
      expect(host.removals).toEqual([]);
    });

    it('keeps readonly imperative mutation for known items', async () => {
      const { fixture, host, list } = await render(variant, { readonly: true });
      list.addItem();
      expect(host.items).toHaveLength(3);
      expect(host.additions[0]).toBe(host.items[2]);
      const inserted = host.items[2];
      list.removeItem(inserted);
      fixture.detectChanges();
      expect(host.items.map((item) => item.id)).toEqual(['one', 'two']);
      expect(host.removals).toEqual([inserted]);
      expect(addButton(fixture)).toBeUndefined();
    });
  });

  describe.each(variants.filter((variant) => variant.reactive))('$selector reactive ownership', (variant) => {
    it('requests consumer-owned insertion synchronously with a null payload', async () => {
      const { fixture, host, list } = await render(variant);
      const created = group('Consumer created');
      const order: string[] = [];
      host.onAdded = (payload) => {
        expect(payload).toBeNull();
        expect(host.array.length).toBe(2);
        order.push('request');
        host.array.push(created);
      };
      list.addReactiveItem();
      order.push('returned');
      fixture.detectChanges();
      expect(order).toEqual(['request', 'returned']);
      expect(host.array.at(2)).toBe(created);
      expect(inputs(fixture)[2].value).toBe('Consumer created');
    });

    it('does not create a control while delayed parent insertion is pending', async () => {
      const { fixture, host, list } = await render(variant);
      const created = group('Delayed');
      const focus = jest.spyOn(HTMLElement.prototype, 'focus');
      host.onAdded = (payload) => {
        host.additions.push(payload);
        void Promise.resolve().then(() => host.array.push(created));
      };
      list.addReactiveItem();
      expect(host.additions).toEqual([null]);
      expect(host.array.length).toBe(2);
      expect(rows(fixture)).toHaveLength(2);
      expect(focus).not.toHaveBeenCalled();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(host.array.at(2)).toBe(created);
      expect(inputs(fixture)[2].value).toBe('Delayed');
      expect(focus).toHaveBeenCalledTimes(1);
      expect(focus.mock.instances[0]).toBe(inputs(fixture)[2]);
    });

    it('checks external push, removeAt, clear, replacement and silent updates while tracking controls', async () => {
      const { fixture, host } = await render(variant, { maxItems: 3, minItems: 1 });
      const first = host.array.at(0);
      const firstRow = rows(fixture)[0];
      const valueChanges = jest.fn();
      host.array.valueChanges.subscribe(valueChanges);
      host.array.push(group('Third'), { emitEvent: false });
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(3);
      expect(addButton(fixture).disabled).toBe(true);
      host.array.removeAt(1, { emitEvent: false });
      fixture.detectChanges();
      expect(rows(fixture)[0]).toBe(firstRow);
      expect(inputs(fixture).map((input) => input.value)).toEqual(['First', 'Third']);
      expect(addButton(fixture).disabled).toBe(false);
      const third = host.array.at(1);
      host.array = new FormArray([third, first]);
      host.parent.setControl('rows', host.array, { emitEvent: false });
      fixture.detectChanges();
      expect(rows(fixture)[1]).toBe(firstRow);
      host.array.clear({ emitEvent: false });
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(0);
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(0);
      expect(addButton(fixture).disabled).toBe(false);
      expect(valueChanges).not.toHaveBeenCalled();
      host.array = new FormArray([first]);
      host.parent.setControl('rows', host.array);
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(1);
      expect(inputs(fixture)[0].value).toBe('First');
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(0);
      const replacementRow = rows(fixture)[0];
      host.array.push(group('Fourth'));
      fixture.detectChanges();
      expect(rows(fixture)[0]).toBe(replacementRow);
      expect(buttons(fixture, 'delete-item-button')).toHaveLength(2);
      host.array.removeAt(0);
      fixture.detectChanges();
      expect(inputs(fixture)[0].value).toBe('Fourth');
      host.array.clear();
      fixture.detectChanges();
      expect(rows(fixture)).toHaveLength(0);
      expect(host.additions).toEqual([]);
      expect(host.removals).toEqual([]);
    });

    it('preserves projected form values, validation, disabled controls and user edits', async () => {
      const array = new FormArray([group(''), group('Disabled', true)]);
      const parent = new FormGroup({ rows: array });
      const { fixture } = await render(variant, { array, parent });
      expect(inputs(fixture).map((input) => [input.value, input.disabled])).toEqual([
        ['', false],
        ['Disabled', true],
      ]);
      expect(parent.invalid).toBe(true);
      inputs(fixture)[0].value = 'Edited';
      inputs(fixture)[0].dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
      expect(array.at(0).controls.name.value).toBe('Edited');
      expect(parent.valid).toBe(true);
      expect(parent.dirty).toBe(true);
      inputs(fixture)[0].dispatchEvent(new Event('blur'));
      expect(parent.touched).toBe(true);
      array.at(0).controls.name.setValue('Programmatic');
      fixture.detectChanges();
      expect(inputs(fixture)[0].value).toBe('Programmatic');
      expect(array.value).toEqual([{ name: 'Programmatic' }]);
      expect(array.getRawValue()).toEqual([{ name: 'Programmatic' }, { name: 'Disabled' }]);
    });

    it('keeps readonly imperative requests/removal and ignores unknown controls', async () => {
      const { fixture, host, list } = await render(variant, { readonly: true });
      list.addReactiveItem();
      expect(host.additions).toEqual([null]);
      expect(host.array.length).toBe(2);
      list.removeReactiveItem(group('Unknown'));
      expect(host.removals).toEqual([]);
      list.removeReactiveItem(host.array.at(0));
      fixture.detectChanges();
      expect(host.removals).toEqual([null]);
      expect(inputs(fixture).map((input) => input.value)).toEqual(['Second']);
      expect(addButton(fixture)).toBeUndefined();
    });
  });

  it.each([
    { addPossible: false, maxItems: undefined, expected: 0 },
    { addPossible: true, maxItems: 2, expected: 2 },
    { addPossible: true, maxItems: 0, expected: 3 },
    { addPossible: true, maxItems: -1, expected: 0 },
  ])('respects initialization add permission/maximum: $addPossible / $maxItems', async ({ addPossible, maxItems, expected }) => {
    const items: Item[] = [];
    const { host } = await render(variants[0], { items, minItems: 3, addPossible, maxItems });
    expect(items).toHaveLength(expected);
    expect(host.additions).toEqual([]);
  });

  it('renders the default add label when optional bindings are omitted', async () => {
    await TestBed.configureTestingModule({ imports: [QuickListComponent] }).compileComponents();
    const fixture = TestBed.createComponent(QuickListComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-cy="add-item-button"]')?.textContent).toContain('NOT SET');
    expect(root.querySelector<HTMLButtonElement>('button')?.disabled).toBe(false);
    expect(root.querySelectorAll('.quick-list-row')).toHaveLength(0);
  });

  it('keeps projected template-driven controls connected to the mutable item', async () => {
    const { fixture, host } = await render(variants[0]);
    const item = host.items[0];
    inputs(fixture)[0].value = 'Edited';
    inputs(fixture)[0].dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(item.name).toBe('Edited');
    item.name = 'Parent update';
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(inputs(fixture)[0].value).toBe('Parent update');
    expect(host.additions).toEqual([]);
  });

  it('emits array and parent form state once, in order, before successful removed(null)', async () => {
    const invalid = group('');
    const disabled = group('Disabled', true);
    const arrayValidator = jest.fn(() => null);
    const parentValidator = jest.fn(() => null);
    const array = new FormArray([invalid, group('Kept'), disabled], { validators: arrayValidator });
    const parent = new FormGroup({ rows: array }, { validators: parentValidator });
    const { list, host, fixture } = await render(variants[2], { array, parent });
    const order: string[] = [];
    const values: unknown[] = [];
    array.valueChanges.subscribe((value) => {
      values.push(value);
      order.push('array value');
      expect(parent.invalid).toBe(true);
    });
    array.statusChanges.subscribe((status) => order.push(`array ${status}`));
    parent.valueChanges.subscribe(() => order.push('parent value'));
    parent.statusChanges.subscribe((status) => order.push(`parent ${status}`));
    host.onRemoved = (payload) => {
      expect(payload).toBeNull();
      expect(parent.valid).toBe(true);
      expect(array.length).toBe(2);
      order.push('removed');
    };
    arrayValidator.mockClear();
    parentValidator.mockClear();
    list.removeReactiveItem(invalid);
    order.push('returned');
    fixture.detectChanges();
    expect(order).toEqual(['array value', 'array VALID', 'parent value', 'parent VALID', 'removed', 'returned']);
    expect(values).toEqual([[{ name: 'Kept' }]]);
    expect(arrayValidator).toHaveBeenCalledTimes(1);
    expect(parentValidator).toHaveBeenCalledTimes(1);
    expect(parent.value).toEqual({ rows: [{ name: 'Kept' }] });
    expect(array.getRawValue()).toEqual([{ name: 'Kept' }, { name: 'Disabled' }]);
    expect(parent.pristine).toBe(true);
    expect(parent.untouched).toBe(true);
    expect(inputs(fixture).map((input) => input.disabled)).toEqual([false, true]);
  });

  it('removes a disabled control once while preserving existing dirty and touched state', async () => {
    const disabled = group('Disabled', true);
    const array = new FormArray([group('Kept'), disabled]);
    const parent = new FormGroup({ rows: array });
    parent.markAsDirty();
    parent.markAsTouched();
    const { list, host, fixture } = await render(variants[3], { array, parent });
    const remove = jest.spyOn(array, 'removeAt');
    const values = jest.fn();
    const statuses = jest.fn();
    array.valueChanges.subscribe(values);
    array.statusChanges.subscribe(statuses);
    list.removeReactiveItem(disabled);
    fixture.detectChanges();
    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith(1);
    expect(values).toHaveBeenCalledTimes(1);
    expect(statuses).toHaveBeenCalledTimes(1);
    expect(array.getRawValue()).toEqual([{ name: 'Kept' }]);
    expect(host.removals).toEqual([null]);
    expect(parent.dirty).toBe(true);
    expect(parent.touched).toBe(true);
    expect(inputs(fixture).map((input) => input.disabled)).toEqual([false]);
  });

  it('retains current propagation when removed nested groups/arrays are mutated and reused', async () => {
    const nested = new FormArray([group('Nested')]);
    const removed = new FormGroup({ children: nested });
    const array = new FormArray([removed]);
    const parent = new FormGroup({ rows: array });
    await TestBed.configureTestingModule({ imports: [BaseQuickListComponent] }).compileComponents();
    const fixture = TestBed.createComponent(BaseQuickListComponent);
    fixture.componentRef.setInput('formArray', array);
    fixture.detectChanges();
    const parentValues = jest.fn();
    parent.valueChanges.subscribe(parentValues);
    fixture.componentInstance.removeReactiveItem(removed);
    expect(parentValues).toHaveBeenCalledTimes(1);
    expect(removed.parent).toBe(array);
    parentValues.mockClear();
    nested.push(group('Added after removal'));
    nested.at(0).controls.name.setValue('Changed after removal');
    expect(parentValues).toHaveBeenCalledTimes(2);
    expect(parent.value).toEqual({ rows: [] });
    const other = new FormArray([removed]);
    parentValues.mockClear();
    nested.at(0).controls.name.setValue('Reused');
    expect(other.value).toEqual([{ children: [{ name: 'Reused' }, { name: 'Added after removal' }] }]);
    expect(parentValues).not.toHaveBeenCalled();
  });

  it.each(variants)('$selector focuses external row growth synchronously without initial autofocus', async (variant) => {
    const focus = jest.spyOn(HTMLElement.prototype, 'focus');
    const { fixture, host, list } = await render(variant);
    expect(focus).not.toHaveBeenCalled();
    const lengths: number[] = [];
    list.itemRows.changes.subscribe(() => lengths.push(list.itemRows.length));
    if (variant.reactive) {
      host.array.push(group('External'), { emitEvent: false });
    } else {
      host.items.push({ id: 'external', name: 'External' });
    }
    fixture.detectChanges();
    expect(lengths).toEqual([3]);
    expect(list.itemRows.last.nativeElement).toBe(rows(fixture)[2]);
    expect(focus).toHaveBeenCalledTimes(1);
    expect(focus.mock.instances[0]).toBe(inputs(fixture)[2]);
    expect(list.rowCountFocus).toBe(3);
  });
});
