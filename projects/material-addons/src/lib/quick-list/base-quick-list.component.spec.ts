import { BaseQuickListComponent, QuickListItem } from './base-quick-list.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray, FormControl } from '@angular/forms';
import { ElementRef, QueryList } from '@angular/core';
import { InteractivityChecker } from '@angular/cdk/a11y';

interface Item extends QuickListItem {
  nested?: { name: string };
}

describe('BaseQuickListComponent', () => {
  let component: BaseQuickListComponent<Item>;
  let fixture: ComponentFixture<BaseQuickListComponent<Item>>;
  let items: Item[];
  let formArray: FormArray<FormControl>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BaseQuickListComponent<Item>);
    component = fixture.componentInstance;
    items = [];
    formArray = new FormArray<FormControl>([]);
    fixture.componentRef.setInput('allItems', items);
    fixture.componentRef.setInput('formArray', formArray);
  });

  afterEach(() => jest.restoreAllMocks());

  it('keeps the existing input defaults', () => {
    expect(component.addLabel()).toBe('NOT SET');
    expect(component.addPossible()).toBe(true);
    expect(component.removePossible()).toBe(true);
    expect(component.blankItem()).toEqual({});
    expect(component.readonly()).toBeUndefined();
    expect(component.minItems()).toBeUndefined();
    expect(component.maxItems()).toBeUndefined();
    expect(TestBed.createComponent(BaseQuickListComponent).componentInstance.formArray()).toBeUndefined();
  });

  it('adds a shallow clone to the supplied array and emits that item', () => {
    const blank = { id: 'template', nested: { name: 'Shared' } };
    fixture.componentRef.setInput('blankItem', blank);
    const added = jest.fn();
    component.added.subscribe(added);
    component.addItem();
    expect(component.allItems()).toBe(items);
    expect(items).toHaveLength(1);
    expect(items[0]).not.toBe(blank);
    expect(items[0].id).toEqual(expect.any(String));
    expect(items[0].nested).toBe(blank.nested);
    expect(added).toHaveBeenCalledTimes(1);
    expect(added).toHaveBeenCalledWith(items[0]);
  });

  it('keeps the projected add callback bound to its component', () => {
    fixture.detectChanges();
    const add = component.addEventFunction;
    add();
    expect(items).toHaveLength(1);
  });

  it('ignores an unknown item even when its ID matches', () => {
    items.push({ id: 'one' });
    const removed = jest.fn();
    component.removed.subscribe(removed);
    component.removeItem({ id: 'one' });
    expect(items).toEqual([{ id: 'one' }]);
    expect(removed).not.toHaveBeenCalled();
  });

  it('blocks array actions when permissions are disabled', () => {
    items.push({ id: 'one' });
    fixture.componentRef.setInput('addPossible', false);
    fixture.componentRef.setInput('removePossible', false);
    const added = jest.fn();
    const removed = jest.fn();
    component.added.subscribe(added);
    component.removed.subscribe(removed);
    component.addItem();
    component.removeItem(items[0]);
    expect(items).toEqual([{ id: 'one' }]);
    expect(added).not.toHaveBeenCalled();
    expect(removed).not.toHaveBeenCalled();
  });

  it('blocks mutations at the minimum and maximum', () => {
    items.push({ id: 'one' });
    fixture.componentRef.setInput('minItems', 1);
    fixture.componentRef.setInput('maxItems', 1);
    const added = jest.fn();
    const removed = jest.fn();
    component.added.subscribe(added);
    component.removed.subscribe(removed);
    component.addItem();
    component.removeItem(items[0]);
    expect(items).toEqual([{ id: 'one' }]);
    expect(added).not.toHaveBeenCalled();
    expect(removed).not.toHaveBeenCalled();
  });

  it('requests reactive insertion without creating a control', () => {
    const added = jest.fn();
    component.added.subscribe(added);
    component.addReactiveItem();
    expect(formArray.length).toBe(0);
    expect(added).toHaveBeenCalledTimes(1);
    expect(added).toHaveBeenCalledWith(null);
  });

  it('blocks reactive actions when permissions are disabled', () => {
    const control = new FormControl();
    formArray.push(control);
    fixture.componentRef.setInput('addPossible', false);
    fixture.componentRef.setInput('removePossible', false);
    const added = jest.fn();
    const removed = jest.fn();
    component.added.subscribe(added);
    component.removed.subscribe(removed);
    component.addReactiveItem();
    component.removeReactiveItem(control);
    expect(formArray.controls).toEqual([control]);
    expect(added).not.toHaveBeenCalled();
    expect(removed).not.toHaveBeenCalled();
  });

  it('ignores a reactive control not owned by the supplied array', () => {
    const control = new FormControl('Kept');
    formArray.push(control);
    const removed = jest.fn();
    component.removed.subscribe(removed);
    component.removeReactiveItem(new FormControl('Unknown'));
    expect(formArray.controls).toEqual([control]);
    expect(removed).not.toHaveBeenCalled();
  });

  it('keeps readonly as a UI setting for imperative array and reactive actions', () => {
    fixture.componentRef.setInput('readonly', true);
    component.addItem();
    expect(items).toHaveLength(1);
    component.removeItem(items[0]);
    const added = jest.fn();
    component.added.subscribe(added);
    component.addReactiveItem();
    expect(items).toEqual([]);
    expect(added).toHaveBeenCalledWith(null);
  });

  describe('focus on row growth', () => {
    let rows: QueryList<ElementRef>;
    let focus: jest.SpyInstance;

    beforeEach(() => {
      jest.spyOn(TestBed.inject(InteractivityChecker), 'isFocusable').mockReturnValue(true);
      focus = jest.spyOn(HTMLElement.prototype, 'focus');
      rows = new QueryList<ElementRef>();
      component.itemRows = rows;
      component.setFocusOnAdd();
    });

    function appendRow(content: string): HTMLElement {
      const row = document.createElement('div');
      row.innerHTML = content;
      rows.reset([...rows.toArray(), new ElementRef(row)]);
      rows.notifyOnChanges();
      return row;
    }

    it('skips candidates rejected by the interactivity checker', () => {
      jest.spyOn(TestBed.inject(InteractivityChecker), 'isFocusable').mockImplementation((element) => element.tagName === 'INPUT');
      const row = appendRow('<button>Hidden action</button><input />');
      expect(focus.mock.instances).toEqual([row.querySelector('input')]);
    });

    it('does not refocus when rows stay the same or shrink', () => {
      appendRow('<input />');
      focus.mockClear();
      rows.notifyOnChanges();
      rows.reset([]);
      rows.notifyOnChanges();
      expect(focus).not.toHaveBeenCalled();
    });

    it('stops handling row growth after destruction', () => {
      fixture.destroy();
      component.setFocusOnAdd();
      appendRow('<input />');
      expect(focus).not.toHaveBeenCalled();
    });
  });
});
