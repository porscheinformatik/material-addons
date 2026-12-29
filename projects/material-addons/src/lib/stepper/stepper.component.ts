import { CdkStep, CdkStepper, STEP_STATE, StepContentPositionState } from '@angular/cdk/stepper';
import {
  AfterContentInit,
  Component,
  ContentChildren,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  QueryList,
  signal,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { StepHeaderComponent } from './step-header/step-header.component';
import { PrimaryButtonComponent } from '../button/primary-button/primary-button.component';
import { StepperPanelDirective } from './stepper-panel.directive';
import { Subscription } from 'rxjs';

// Signal Forms are not supported by this component's reactive-forms contract.
function isAbstractControl(control: unknown): control is AbstractControl {
  return control instanceof AbstractControl;
}

@Component({
  selector: 'mad-step',
  templateUrl: './step.component.html',
  styleUrls: ['./stepper.component.scss'],
  providers: [{ provide: CdkStep, useExisting: StepComponent }],
  encapsulation: ViewEncapsulation.None,
  imports: [PrimaryButtonComponent],
})
export class StepComponent extends CdkStep implements AfterContentInit, OnChanges {
  /** Attempted Next action. A subscriber takes ownership of navigation. */
  @Output() onNext = new EventEmitter<void>();

  /** Attempted Done action, including invalid attempts. A subscriber takes ownership of navigation. */
  @Output() onDone = new EventEmitter<void>();

  /** Target header index. A subscriber takes ownership of selection. */
  @Output() onHeaderClick = new EventEmitter<number>();

  private readonly stepClosedSignal = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private readonly consumerCompleted = signal<boolean | undefined>(undefined);
  private readonly temporaryCompleted = signal(false);
  private readonly temporaryErrorSuppression = signal(false);
  // Bridge reactive-form events and control replacement into signal tracking
  // so CDK computed state and templates do not retain stale form state.
  private readonly controlStateVersion = signal(0);
  private controlEvents: Subscription | undefined;
  private observedControl: CdkStep['stepControl'];

  override get completed(): boolean {
    this.controlStateVersion();
    const explicit = this.consumerCompleted();
    if (this.temporaryCompleted()) {
      return true;
    }
    // CDK has no public API to unset a completion override. Keep its default
    // reactive-form derivation here after consuming the compatibility override.
    return explicit ?? (this.interacted && (!this.stepControl || (isAbstractControl(this.stepControl) && this.stepControl.valid)));
  }

  override get hasError(): boolean {
    this.controlStateVersion();
    return !this.temporaryErrorSuppression() && super.hasError;
  }

  get stepClosed(): boolean {
    return this.stepClosedSignal();
  }

  override set completed(completed: boolean) {
    this.consumerCompleted.set(completed);
    this.temporaryCompleted.set(false);
    super.completed = completed;
  }

  override set hasError(hasError: boolean) {
    this.temporaryErrorSuppression.set(false);
    super.hasError = hasError;
  }

  set stepClosed(stepClosed: boolean) {
    this.stepClosedSignal.set(stepClosed);
  }

  ngAfterContentInit(): void {
    this._stepper.selectionChange.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => (this.stepClosed = false));
  }

  override ngOnChanges(): void {
    super.ngOnChanges();
    if (this.observedControl === this.stepControl) {
      return;
    }
    this.observedControl = this.stepControl;
    this.controlStateVersion.update((version) => version + 1);
    this.controlEvents?.unsubscribe();
    this.controlEvents = undefined;
    if (isAbstractControl(this.stepControl)) {
      this.controlEvents = this.stepControl.events
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.controlStateVersion.update((version) => version + 1));
    }
  }

  next(markFormAsTouched = true): void {
    const valid = this.stepValidation(markFormAsTouched);
    if (!this.onNext.observed && (valid || this.optional)) {
      this._stepper.next();
    }
    this.onNext.emit();
  }

  selectAndMarkAsTouched(index: number): void {
    const selectedStepControl = this._stepper.selected?.stepControl;
    if (isAbstractControl(selectedStepControl)) {
      selectedStepControl.markAllAsTouched();
    }
    this.stepClosed = false;
    if (!this.onHeaderClick.observed) {
      this.select();
    }
    this.onHeaderClick.emit(index);
  }

  completeLast(): void {
    const valid = this.stepValidation(true);
    const previousSteps = this._stepper.steps.toArray().slice(0, this._stepper.steps.toArray().indexOf(this));
    this.stepClosed =
      valid &&
      previousSteps.every(
        (step) =>
          step.optional ||
          step.completed ||
          (isAbstractControl(step.stepControl) && !step.stepControl.invalid && !step.stepControl.pending && step.interacted),
      );
    if (this.stepClosed) {
      // Move focus out of the panel before it becomes inert.
      this._stepper._stepHeader.get(this._stepper.steps.toArray().indexOf(this))?.focus();
    }
    if (!this.onDone.observed) {
      this._stepper.next();
    }
    this.onDone.emit();
  }

  /** Marks the step complete until the next validated action. Does not reset form data. */
  resetValidations(): void {
    this.temporaryCompleted.set(true);
    this.temporaryErrorSuppression.set(true);
    // CDK navigation checks its own override, not the public completed getter.
    // Bypass our setter so this temporary value does not become consumer intent.
    super.completed = true;
    this.state = STEP_STATE.DONE;
  }

  override reset(): void {
    this.temporaryCompleted.set(false);
    this.temporaryErrorSuppression.set(false);
    if (this.consumerCompleted() !== undefined) {
      this.consumerCompleted.set(false);
    }
    this.stepClosed = false;
    this.state = STEP_STATE.NUMBER;
    super.reset();
  }

  private stepValidation(markFormAsTouched: boolean): boolean {
    if (this.temporaryCompleted()) {
      this.temporaryCompleted.set(false);
      super.completed = this.consumerCompleted() ?? false;
    }
    this.temporaryErrorSuppression.set(false);
    if (markFormAsTouched && isAbstractControl(this.stepControl)) {
      this.stepControl.markAllAsTouched();
    }
    if (!this.interacted) {
      this.interacted = true;
      this.interactedStream.emit(this);
    }
    const valid = isAbstractControl(this.stepControl) ? this.stepControl.valid || this.stepControl.disabled : this.completed;
    this.state = valid ? STEP_STATE.DONE : this.hasError ? STEP_STATE.ERROR : STEP_STATE.NUMBER;
    // Validation does not replace consumer inputs with permanent overrides.
    return valid;
  }
}

@Component({
  selector: 'mad-stepper',
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss'],
  host: {
    class: 'stepper-vertical',
    'aria-orientation': 'vertical',
    role: 'tablist',
  },
  providers: [{ provide: CdkStepper, useExisting: StepperComponent }],
  encapsulation: ViewEncapsulation.None,
  imports: [NgTemplateOutlet, StepHeaderComponent, StepperPanelDirective],
})
export class StepperComponent extends CdkStepper implements OnInit, AfterContentInit {
  /** Emitted after the current panel finishes opening, also when motion is reduced. */
  @Output() readonly animationDone = new EventEmitter<void>();

  @Input() nextButtonLabel: string;
  @Input() doneButtonLabel: string;

  @ViewChildren(StepHeaderComponent) override _stepHeader: QueryList<StepHeaderComponent>;
  @ContentChildren(StepComponent, { descendants: true }) override _steps: QueryList<StepComponent>;
  override readonly steps = new QueryList<StepComponent>();

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    super();
    this.orientation = 'vertical';
  }

  ngOnInit(): void {
    this.linear = true;
  }

  override ngAfterContentInit(): void {
    super.ngAfterContentInit();
    this.steps.changes.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this._stateChanged());
  }

  override _getAnimationDirection(index: number): StepContentPositionState {
    if (this.selectedIndex === this.steps.length - 1 && this.steps.last?.stepClosed) {
      return 'next';
    }
    return super._getAnimationDirection(index);
  }

  _stepIsNavigable(index: number, step: StepComponent): boolean {
    return step.completed || this.selectedIndex === index || !this.linear;
  }

  protected stepHasError(step: StepComponent): boolean {
    const control = step.stepControl;
    return step.hasError || (isAbstractControl(control) && control.invalid && (control.touched || control.dirty));
  }

  protected stepCompleted(step: StepComponent): boolean {
    const control = step.stepControl;
    return (
      !this.stepHasError(step) && (step.completed || (isAbstractControl(control) && control.valid && (control.touched || control.dirty)))
    );
  }

  protected panelOpened(step: StepComponent, index: number): void {
    if (this.selectedIndex === index && !step.stepClosed) {
      this.animationDone.emit();
    }
  }

  protected onHeaderKeydown(event: KeyboardEvent, step: StepComponent, index: number): void {
    event.stopPropagation();
    if (!event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      step.selectAndMarkAsTouched(index);
    } else {
      this._onKeydown(event);
    }
  }
}
