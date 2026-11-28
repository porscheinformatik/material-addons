import { BaseQuickListComponent, QuickListItem } from './base-quick-list.component';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormArray, FormBuilder, FormControl } from '@angular/forms';
import { ElementRef, QueryList } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { InteractivityChecker } from '@angular/cdk/a11y';

describe('BaseQuickListComponent', () => {
  let component: BaseQuickListComponent<QuickListItem>;
  let fixture: ComponentFixture<BaseQuickListComponent<QuickListItem>>;

  let items: QuickListItem[];
  let formArray: FormArray<FormControl>;
  let checker: InteractivityChecker;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseQuickListComponent],
      providers: [FormBuilder],
    }).compileComponents();

    checker = TestBed.inject(InteractivityChecker);
    jest.spyOn(checker, 'isFocusable').mockReturnValue(true);
    fixture = TestBed.createComponent(BaseQuickListComponent<QuickListItem>);
    component = fixture.componentInstance;
    items = [];
    formArray = new FormArray<FormControl>([]);
    fixture.componentRef.setInput('allItems', items);
    fixture.componentRef.setInput('formArray', formArray);
  });

  afterEach(() => jest.restoreAllMocks());

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('retains signal defaults and explicitly undefined optional inputs', () => {
    const optionalInputs = ['readonly', 'minItems', 'maxItems', 'formArray'] as const;
    const defaults = TestBed.createComponent(BaseQuickListComponent<QuickListItem>);
    const list = defaults.componentInstance;
    expect(list.allItems()).toEqual([]);
    expect(list.addLabel()).toBe('NOT SET');
    expect(list.addPossible()).toBe(true);
    expect(list.removePossible()).toBe(true);
    expect(list.blankItem()).toEqual({});
    for (const name of optionalInputs) {
      expect(list[name]()).toBeUndefined();
      defaults.componentRef.setInput(name, undefined);
      expect(list[name]()).toBeUndefined();
    }
  });

  it('ngOnInit should add items as per minItems', () => {
    fixture.componentRef.setInput('minItems', 3);
    fixture.detectChanges();
    expect(items.length).toBe(3);
  });

  it('addItem should add a new item and emit added event', () => {
    const addedSpy = jest.spyOn(component.added, 'emit');
    fixture.detectChanges();
    component.addItem();
    expect(items.length).toBe(1);
    expect(addedSpy).toHaveBeenCalledTimes(1);
    expect(addedSpy).toHaveBeenCalledWith(items[0]);
  });

  it('initializes a standalone add callback during ngOnInit that keeps its owning instance', () => {
    expect(component.addEventFunction).toBeUndefined();
    const added = jest.fn();
    component.added.subscribe(added);
    fixture.detectChanges();
    const add = component.addEventFunction;

    expect(add()).toBeUndefined();

    expect(items).toHaveLength(1);
    expect(added).toHaveBeenCalledTimes(1);
    expect(added).toHaveBeenCalledWith(items[0]);
  });

  it.each([
    { index: 0, remaining: ['2', '3'] },
    { index: 2, remaining: ['1', '2'] },
  ])('removes the known item at index $index and emits once', ({ index, remaining }) => {
    items.push({ id: '1' }, { id: '2' }, { id: '3' });
    const item = items[index];
    const removed = jest.fn();
    component.removed.subscribe(removed);
    component.removeItem(item);
    expect(component.allItems()).toBe(items);
    expect(items.map((entry) => entry.id)).toEqual(remaining);
    expect(removed).toHaveBeenCalledTimes(1);
    expect(removed).toHaveBeenCalledWith(item);
  });

  it('ignores an unknown item in an empty array without emitting', () => {
    const removed = jest.fn();
    component.removed.subscribe(removed);
    component.removeItem({ id: 'missing' });
    expect(component.allItems()).toBe(items);
    expect(items).toEqual([]);
    expect(removed).not.toHaveBeenCalled();
  });

  it.each([
    { reason: 'removal is disabled', removePossible: false, minItems: undefined },
    { reason: 'the minimum is reached', removePossible: true, minItems: 2 },
  ])('does not remove or emit when $reason', ({ removePossible, minItems }) => {
    items.push({ id: '1' }, { id: '2' });
    fixture.componentRef.setInput('removePossible', removePossible);
    fixture.componentRef.setInput('minItems', minItems);
    const removed = jest.fn();
    component.removed.subscribe(removed);
    component.removeItem(items[0]);
    expect(items.map((item) => item.id)).toEqual(['1', '2']);
    expect(removed).not.toHaveBeenCalled();
  });

  it('isAddAllowed and isDeleteAllowed should work properly with different maxItems and minItems', () => {
    fixture.componentRef.setInput('maxItems', 3);
    fixture.componentRef.setInput('minItems', 1);
    expect(component.isAddAllowed()).toBeTruthy();
    expect(component.isDeleteAllowed()).toBeFalsy();
    items.push({ id: '1' }, { id: '2' }, { id: '3' });
    expect(component.isAddAllowed()).toBeFalsy();
    expect(component.isDeleteAllowed()).toBeTruthy();
  });

  it('sets up focus after the initial render without focusing', () => {
    const setup = jest.spyOn(component, 'setFocusOnAdd');
    fixture.detectChanges();
    TestBed.tick();
    expect(setup).toHaveBeenCalledTimes(1);
    expect(component.rowCountFocus).toBe(0);
  });

  it('runs only the latest deferred focus setup when the view hook is repeated', () => {
    fixture.detectChanges();
    TestBed.tick();
    const setup = jest.spyOn(component, 'setFocusOnAdd');

    component.ngAfterViewInit();
    component.ngAfterViewInit();
    TestBed.tick();

    expect(setup).toHaveBeenCalledTimes(1);
    expect(component.rowCountFocus).toBe(0);
  });

  it('keeps explicit focus setup from being repeated by a pending render callback', () => {
    fixture.detectChanges();
    TestBed.tick();
    const setup = jest.spyOn(component, 'setFocusOnAdd');

    component.ngAfterViewInit();
    component.setFocusOnAdd();
    TestBed.tick();

    expect(setup).toHaveBeenCalledTimes(1);
    expect(component.rowCountFocus).toBe(0);
  });

  it('focuses the first usable match synchronously on growth, including a native button with tabindex -1', () => {
    const rows = new QueryList<ElementRef>();
    const row = document.createElement('div');
    const first = document.createElement('button');
    first.tabIndex = -1;
    const second = document.createElement('input');
    const firstFocus = jest.spyOn(first, 'focus');
    const secondFocus = jest.spyOn(second, 'focus');
    row.append(first, second);
    rows.reset([new ElementRef(row)]);
    component.itemRows = rows;
    component.setFocusOnAdd();
    expect(firstFocus).not.toHaveBeenCalled();
    rows.notifyOnChanges();
    expect(firstFocus).not.toHaveBeenCalled();
    rows.reset([new ElementRef(document.createElement('div')), new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(firstFocus).toHaveBeenCalledTimes(1);
    expect(secondFocus).not.toHaveBeenCalled();
    expect(component.rowCountFocus).toBe(2);
    rows.reset([new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(firstFocus).toHaveBeenCalledTimes(1);
    expect(component.rowCountFocus).toBe(1);
  });

  it('skips a rejected focus candidate and focuses the next usable match', () => {
    const rows = new QueryList<ElementRef>();
    component.itemRows = rows;
    component.setFocusOnAdd();
    const row = document.createElement('div');
    const first = document.createElement('input');
    const next = document.createElement('input');
    const firstFocus = jest.spyOn(first, 'focus');
    const nextFocus = jest.spyOn(next, 'focus');
    const isFocusable = jest.spyOn(checker, 'isFocusable').mockImplementation((element) => element === next);
    row.append(first, next);
    rows.reset([new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(firstFocus).not.toHaveBeenCalled();
    expect(nextFocus).toHaveBeenCalledTimes(1);
    expect(isFocusable).toHaveBeenCalledWith(first);
    expect(isFocusable).toHaveBeenCalledWith(next);
  });

  it.each(['disabled fieldset', 'inert ancestor'])('skips a candidate blocked by %s even when the checker accepts it', (state) => {
    const rows = new QueryList<ElementRef>();
    component.itemRows = rows;
    component.setFocusOnAdd();
    const row = document.createElement('div');
    const ancestor = document.createElement(state === 'disabled fieldset' ? 'fieldset' : 'div');
    ancestor.setAttribute(state === 'disabled fieldset' ? 'disabled' : 'inert', '');
    const first = document.createElement('input');
    const next = document.createElement('input');
    const firstFocus = jest.spyOn(first, 'focus');
    const nextFocus = jest.spyOn(next, 'focus');
    ancestor.append(first);
    row.append(ancestor, next);
    rows.reset([new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(firstFocus).not.toHaveBeenCalled();
    expect(nextFocus).toHaveBeenCalledTimes(1);
  });

  it('leaves focus alone without a usable target and still tracks later growth', () => {
    const rows = new QueryList<ElementRef>();
    component.itemRows = rows;
    component.setFocusOnAdd();
    const row = document.createElement('div');
    const input = document.createElement('input');
    const focus = jest.spyOn(input, 'focus');
    row.append(input);
    jest.spyOn(checker, 'isFocusable').mockReturnValue(false);
    rows.reset([new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(focus).not.toHaveBeenCalled();
    expect(component.rowCountFocus).toBe(1);
    jest.spyOn(checker, 'isFocusable').mockReturnValue(true);
    rows.reset([new ElementRef(document.createElement('div')), new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(focus).toHaveBeenCalledTimes(1);
    expect(component.rowCountFocus).toBe(2);
  });

  it('tracks growing rows without focusable content and can focus a later row', () => {
    const rows = new QueryList<ElementRef>();
    component.itemRows = rows;
    component.setFocusOnAdd();
    const emptyRow = new ElementRef(document.createElement('div'));
    rows.reset([emptyRow]);
    expect(() => rows.notifyOnChanges()).not.toThrow();
    expect(component.rowCountFocus).toBe(1);
    const row = document.createElement('div');
    const input = document.createElement('input');
    const focus = jest.spyOn(input, 'focus');
    row.append(input);
    rows.reset([emptyRow, new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(focus).toHaveBeenCalledTimes(1);
    expect(component.rowCountFocus).toBe(2);
  });

  it('isAddReactiveAllowed should return based on maxItems and the formArray controls length', () => {
    fixture.componentRef.setInput('maxItems', 2);
    fixture.componentRef.setInput('addPossible', true);
    formArray.push(new FormControl());
    expect(component.isAddReactiveAllowed()).toBeTruthy();
    formArray.push(new FormControl());
    expect(component.isAddReactiveAllowed()).toBeFalsy();
  });

  it('addReactiveItem should emit when item addition is allowed', () => {
    const spy = jest.spyOn(component.added, 'emit');
    fixture.componentRef.setInput('maxItems', 2);
    fixture.componentRef.setInput('addPossible', true);
    component.addReactiveItem();
    expect(spy).toHaveBeenCalledWith(null);
  });

  it('addReactiveItem should not emit when item addition is not allowed', () => {
    const spy = jest.spyOn(component.added, 'emit');
    fixture.componentRef.setInput('maxItems', 0);
    fixture.componentRef.setInput('addPossible', false);
    component.addReactiveItem();
    expect(spy).not.toHaveBeenCalled();
  });

  it('isDeleteReactiveAllowed should return true or false based on minItems and the formArray controls length', () => {
    fixture.componentRef.setInput('minItems', 1);
    fixture.componentRef.setInput('removePossible', true);
    formArray.push(new FormControl());
    formArray.push(new FormControl());
    expect(component.isDeleteReactiveAllowed()).toBeTruthy();
    formArray.removeAt(1);
    expect(component.isDeleteReactiveAllowed()).toBeFalsy();
  });

  it('removeReactiveItem should remove and emit when item deletion is allowed', () => {
    const formControl = new FormControl();
    formArray.push(formControl);
    const spy = jest.spyOn(component.removed, 'emit');
    fixture.componentRef.setInput('removePossible', true);
    component.removeReactiveItem(formControl);
    expect(formArray.controls).not.toContain(formControl);
    expect(spy).toHaveBeenCalledWith(null);
  });

  it('removeReactiveItem should not remove or emit when item deletion is not allowed', () => {
    const formControl = new FormControl();
    formArray.push(formControl);
    const spy = jest.spyOn(component.removed, 'emit');
    fixture.componentRef.setInput('removePossible', false);
    component.removeReactiveItem(formControl);
    expect(formArray.controls).toContain(formControl);
    expect(spy).not.toHaveBeenCalled();
  });

  it('releases the previous row-change subscription on repeated focus setup and destroys the last one', () => {
    const changes = new Subject<QueryList<ElementRef>>();
    let subscriptions = 0;
    const rows = new QueryList<ElementRef>();
    Object.defineProperty(rows, 'changes', {
      value: new Observable<QueryList<ElementRef>>((subscriber) => {
        subscriptions++;
        const subscription = changes.subscribe(subscriber);
        return () => {
          subscriptions--;
          subscription.unsubscribe();
        };
      }),
    });
    component.itemRows = rows;
    component.setFocusOnAdd();
    component.setFocusOnAdd();
    expect(subscriptions).toBe(1);
    fixture.destroy();
    expect(subscriptions).toBe(0);
  });

  it('does not focus or update the saved row count after destruction', () => {
    const rows = new QueryList<ElementRef>();
    component.itemRows = rows;
    component.setFocusOnAdd();
    const row = document.createElement('div');
    const input = document.createElement('input');
    const focus = jest.spyOn(input, 'focus');
    row.append(input);
    fixture.destroy();
    rows.reset([new ElementRef(row)]);
    rows.notifyOnChanges();
    expect(focus).not.toHaveBeenCalled();
    expect(component.rowCountFocus).toBe(0);
    component.setFocusOnAdd();
    expect(component.rowCountFocus).toBe(0);
  });

  it('disposes pending focus setup when destroyed before it runs', fakeAsync(() => {
    const setup = jest.spyOn(component, 'setFocusOnAdd');
    component.itemRows = new QueryList<ElementRef>();
    component.ngAfterViewInit();
    fixture.destroy();
    TestBed.tick();
    tick(1);
    expect(setup).not.toHaveBeenCalled();
  }));
});
