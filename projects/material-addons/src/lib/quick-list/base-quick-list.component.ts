import {
  afterNextRender,
  AfterRenderRef,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  InputSignal,
  OnInit,
  output,
  OutputEmitterRef,
  QueryList,
  TemplateRef,
  ViewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { AbstractControl, FormArray, FormBuilder } from '@angular/forms';
import { InteractivityChecker } from '@angular/cdk/a11y';

export interface QuickListItem {
  id: string;
}

@Component({
  selector: 'mad-base-quick-list',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
  standalone: true,
})
export class BaseQuickListComponent<T> implements OnInit, AfterViewInit {
  @ContentChild(TemplateRef) itemTemplate: TemplateRef<any>;
  @ViewChildren('row') itemRows: QueryList<ElementRef>;

  readonly allItems = input<T[]>([]);
  readonly addLabel = input('NOT SET');
  readonly addPossible = input(true);
  readonly removePossible = input(true);
  readonly blankItem = input<any>({});
  readonly readonly: InputSignal<boolean | undefined> = input<boolean>();
  readonly maxItems: InputSignal<number | undefined> = input<number>();
  readonly minItems: InputSignal<number | undefined> = input<number>();
  readonly formArray: InputSignal<FormArray | undefined> = input<FormArray>();

  readonly added: OutputEmitterRef<T | null> = output<T | null>();
  readonly removed: OutputEmitterRef<T | null> = output<T | null>();
  rowCountFocus: number;
  addEventFunction: () => void;

  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly interactivityChecker = inject(InteractivityChecker);
  private focusSetup: AfterRenderRef | undefined;
  private rowChangesSubscription: Subscription | undefined;

  constructor(
    public changeDetectorRef: ChangeDetectorRef,
    public formBuilder: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.addEventFunction = () => this.addItem();
    if (this.minItems()) {
      for (let n = this.allItems().length; n < this.minItems(); n++) {
        this.internalAddItem();
      }
    }
  }

  ngAfterViewInit(): void {
    this.focusSetup?.destroy();
    this.focusSetup = afterNextRender(() => this.setFocusOnAdd(), { injector: this.injector });
  }

  addItem(): void {
    const newItem = this.internalAddItem();
    if (newItem) {
      this.added.emit(newItem);
    }
  }

  addReactiveItem(): void {
    if (this.isAddReactiveAllowed()) {
      this.added.emit(null);
    }
  }

  removeItem(item: T): void {
    if (this.isDeleteAllowed()) {
      const items = this.allItems();
      const index = items.indexOf(item);
      if (index >= 0) {
        items.splice(index, 1);
        this.removed.emit(item);
      }
    }
  }

  removeReactiveItem(item: AbstractControl<any>): void {
    if (this.isDeleteReactiveAllowed()) {
      const formArray = this.formArray();
      const index = formArray.controls.indexOf(item);
      if (index >= 0) {
        formArray.removeAt(index);
        this.removed.emit(null);
      }
    }
  }

  setFocusOnAdd(): void {
    if (this.destroyRef.destroyed) {
      return;
    }
    this.focusSetup?.destroy();
    this.focusSetup = undefined;
    this.rowChangesSubscription?.unsubscribe();
    this.rowCountFocus = this.itemRows.length;
    this.rowChangesSubscription = this.itemRows.changes
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((rows: QueryList<ElementRef>) => this.onRowsChanged(rows));
  }

  isAddAllowed(): boolean {
    return this.addPossible() && (!this.maxItems() || this.allItems()?.length < this.maxItems());
  }

  isAddReactiveAllowed(): boolean {
    return this.addPossible() && (!this.maxItems() || this.formArray()?.controls.length < this.maxItems());
  }

  isDeleteAllowed(): boolean {
    return this.removePossible() && (!this.minItems() || this.allItems()?.length > this.minItems());
  }

  isDeleteReactiveAllowed(): boolean {
    return this.removePossible() && (!this.minItems() || this.formArray()?.controls.length > this.minItems());
  }

  private onRowsChanged(rows: QueryList<ElementRef>): void {
    if (rows.length > this.rowCountFocus && rows.last) {
      const row = rows.last.nativeElement as HTMLElement;
      const candidates = row.querySelectorAll<HTMLElement>("button, a, input, select, textarea, [tabindex]:not([tabindex='-1'])");
      const firstFocusable = Array.from(candidates).find(
        (candidate) => !candidate.matches(':disabled') && !candidate.closest('[inert]') && this.interactivityChecker.isFocusable(candidate),
      );
      firstFocusable?.focus();
    }
    this.rowCountFocus = rows.length;
  }

  private internalAddItem(): T {
    if (this.isAddAllowed()) {
      const newItem = { ...(this.blankItem() as object) } as T & QuickListItem;
      newItem.id = Math.random().toString(36).substring(2);
      this.allItems().push(newItem);
      this.changeDetectorRef.detectChanges();
      return newItem;
    }
    return null;
  }
}
