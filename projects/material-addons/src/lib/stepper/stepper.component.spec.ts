import { CdkStepLabel, STEP_STATE } from '@angular/cdk/stepper';
import { Component, input, signal, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { StepComponent, StepperComponent } from './stepper.component';

@Component({
  imports: [StepperComponent, StepComponent, ReactiveFormsModule],
  template: `
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step label="Person" [stepControl]="person" [optional]="optional" [editable]="editable" errorMessage="Enter a name">
        <input aria-label="Name" [formControl]="person" />
      </mad-step>
      <mad-step label="Contact" [stepControl]="contact">
        <input aria-label="Email" [formControl]="contact" />
      </mad-step>
      <mad-step label="Review" [stepControl]="review">Review your information</mad-step>
    </mad-stepper>
  `,
})
class StepperTestHost {
  @ViewChild(StepperComponent) stepper: StepperComponent;

  readonly person = new FormControl('', { nonNullable: true, validators: (control) => Validators.required(control) });
  readonly contact = new FormControl('contact@example.com', {
    nonNullable: true,
    validators: (control) => Validators.required(control),
  });
  readonly review = new FormControl('confirmed', { nonNullable: true, validators: (control) => Validators.required(control) });
  optional = false;
  editable = true;
}

@Component({
  imports: [StepperComponent, StepComponent, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submitted()">
      <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
        <mad-step label="Details" [stepControl]="form.controls.name">
          <input aria-label="Name" [formControl]="form.controls.name" />
        </mad-step>
        <mad-step label="Review" [stepControl]="form.controls.review">Review your information</mad-step>
      </mad-stepper>
      <button type="submit">Submit workflow</button>
    </form>
  `,
})
class SingleFormStepperTestHost {
  @ViewChild(StepperComponent) stepper: StepperComponent;

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
    review: new FormControl('Ready', { nonNullable: true }),
  });
  readonly submitted = jest.fn();
}

@Component({
  imports: [StepperComponent, StepComponent, CdkStepLabel],
  template: `
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step label="Fallback" [stepControl]="control">
        <ng-template cdkStepLabel><strong>Custom label</strong></ng-template>
        Content
      </mad-step>
    </mad-stepper>
  `,
})
class TemplateLabelTestHost {
  readonly control = new FormControl('valid');
}

@Component({
  imports: [StepperComponent, StepComponent],
  template: `
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step label="Outer first" [stepControl]="control">Outer first content</mad-step>
      <mad-step label="Outer last" [stepControl]="control">
        <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
          <mad-step label="Inner" [stepControl]="control">Inner content</mad-step>
        </mad-stepper>
      </mad-step>
    </mad-stepper>
  `,
})
class NestedStepperTestHost {
  @ViewChild(StepperComponent) stepper: StepperComponent;

  readonly control = new FormControl('valid');
}

@Component({
  imports: [StepperComponent, StepComponent],
  template: `
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step label="Optional" [stepControl]="control" [completed]="completion()" [optional]="true">Optional content</mad-step>
      <mad-step label="Review" [stepControl]="control">Review content</mad-step>
    </mad-stepper>
  `,
})
class CompletionInputTestHost {
  @ViewChild(StepperComponent) stepper: StepperComponent;

  readonly completion = input<boolean | string>('false');
  readonly control = new FormControl('', { validators: (control) => Validators.required(control) });
}

@Component({
  imports: [StepperComponent, StepComponent],
  template: `
    <mad-stepper nextButtonLabel="Next" doneButtonLabel="Done">
      <mad-step label="Details" [stepControl]="control()">Details content</mad-step>
      <mad-step label="Review" [stepControl]="review">Review content</mad-step>
    </mad-stepper>
  `,
})
class ControlReplacementTestHost {
  @ViewChild(StepperComponent) stepper: StepperComponent;

  readonly control = signal(new FormControl('Ada', { nonNullable: true, validators: (control) => Validators.required(control) }));
  readonly review = new FormControl('Ready', { nonNullable: true });
}

function queryElement<T extends HTMLElement = HTMLElement>(root: HTMLElement, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing test element: ${selector}`);
  }
  return element;
}

describe('StepperComponent', () => {
  let fixture: ComponentFixture<StepperTestHost>;
  let host: StepperTestHost;
  let stepper: StepperComponent;
  let root: HTMLElement;

  const steps = (): StepComponent[] => stepper.steps.toArray();
  const headers = (): HTMLElement[] => Array.from(root.querySelectorAll<HTMLElement>('mad-step-header'));
  const panels = (): HTMLElement[] => Array.from(root.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

  function completeFirstStep(): void {
    host.person.setValue('Ada');
    steps()[0].next();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        StepperTestHost,
        SingleFormStepperTestHost,
        TemplateLabelTestHost,
        NestedStepperTestHost,
        CompletionInputTestHost,
        ControlReplacementTestHost,
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(StepperTestHost);
    root = fixture.nativeElement as HTMLElement;
    host = fixture.componentInstance;
    fixture.detectChanges();
    stepper = host.stepper;
  });

  it('starts on the first step with associated tab and panel IDs', () => {
    expect(stepper.selectedIndex).toBe(0);
    expect(headers()).toHaveLength(3);
    expect(headers()[0].getAttribute('aria-selected')).toBe('true');
    expect(headers()[0].getAttribute('aria-controls')).toBe(panels()[0].id);
    expect(panels()[0].getAttribute('aria-labelledby')).toBe(headers()[0].id);
    expect(panels()[0].getAttribute('aria-expanded')).toBe('true');
  });

  it('marks an invalid form touched without advancing', () => {
    steps()[0].next();
    fixture.detectChanges();
    expect(host.person.touched).toBe(true);
    expect(stepper.selectedIndex).toBe(0);
    expect(headers()[0].querySelector('.step-state-error')).not.toBeNull();
  });

  it('can validate without marking the form touched', () => {
    steps()[0].next(false);
    expect(host.person.touched).toBe(false);
    expect(stepper.selectedIndex).toBe(0);
  });

  it('advances automatically after successful validation', () => {
    completeFirstStep();
    expect(stepper.selectedIndex).toBe(1);
    expect(steps()[0].completed).toBe(true);
    expect(headers()[0].querySelector('.step-state-complete')).not.toBeNull();
  });

  it('validates and advances with Next without submitting a form around the entire stepper', () => {
    const singleFormFixture = TestBed.createComponent(SingleFormStepperTestHost);
    singleFormFixture.detectChanges();
    const singleFormHost = singleFormFixture.componentInstance;
    const element: HTMLElement = singleFormFixture.nativeElement;
    const next = queryElement<HTMLButtonElement>(element, '[data-cy="next-step-button"] button');

    next.click();
    singleFormFixture.detectChanges();
    expect(singleFormHost.form.controls.name.touched).toBe(true);
    expect(singleFormHost.stepper.selectedIndex).toBe(0);
    expect(singleFormHost.submitted).not.toHaveBeenCalled();

    singleFormHost.form.controls.name.setValue('Ada');
    singleFormFixture.detectChanges();
    next.click();
    singleFormFixture.detectChanges();
    expect(singleFormHost.stepper.selectedIndex).toBe(1);
    expect(singleFormHost.submitted).not.toHaveBeenCalled();

    queryElement<HTMLButtonElement>(element, 'button[type="submit"]').click();
    expect(singleFormHost.submitted).toHaveBeenCalledTimes(1);
  });

  it('lets an onNext subscriber own navigation and receives no payload', () => {
    host.person.setValue('Ada');
    const handler = jest.fn();
    steps()[0].onNext.subscribe(handler);
    steps()[0].next();
    expect(handler).toHaveBeenCalledWith(undefined);
    expect(stepper.selectedIndex).toBe(0);
    stepper.next();
    expect(stepper.selectedIndex).toBe(1);
  });

  it('emits onNext for an invalid attempt without advancing', () => {
    const handler = jest.fn();
    steps()[0].onNext.subscribe(handler);
    steps()[0].next();
    expect(handler).toHaveBeenCalledWith(undefined);
    expect(host.person.touched).toBe(true);
    expect(stepper.selectedIndex).toBe(0);
  });

  it('rechecks a previously completed form before navigating past it', () => {
    completeFirstStep();
    host.person.setValue('');
    headers()[2].click();
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(1);
    expect(steps()[0].completed).toBe(false);
  });

  it('blocks pending validation without presenting it as an error', () => {
    host.person.setValue('Ada');
    host.person.markAsPending();
    steps()[0].next();
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(0);
    expect(steps()[0].hasError).toBe(false);
    expect(headers()[0].querySelector('.step-state-error')).toBeNull();
  });

  it('allows a disabled control to proceed', () => {
    host.person.disable();
    steps()[0].next();
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(1);
    expect(steps()[0].hasError).toBe(false);
  });

  it('allows an invalid optional step to be skipped', () => {
    host.optional = true;
    fixture.detectChanges();
    steps()[0].next();
    expect(stepper.selectedIndex).toBe(1);
  });

  it('does not return to a completed step with editable=false', () => {
    host.editable = false;
    fixture.detectChanges();
    completeFirstStep();
    headers()[0].click();
    expect(stepper.selectedIndex).toBe(1);
  });

  it('preserves explicit completion and resetValidations as consumer overrides', () => {
    steps()[0].resetValidations();
    fixture.detectChanges();
    expect(steps()[0].completed).toBe(true);
    expect(steps()[0].hasError).toBe(false);
    stepper.next();
    expect(stepper.selectedIndex).toBe(1);
  });

  it('revalidates an invalid form and consumes resetValidations before automatic Next', () => {
    steps()[0].resetValidations();
    steps()[0].next();
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(0);
    expect(steps()[0].completed).toBe(false);
    expect(steps()[0].hasError).toBe(true);
    expect(host.person.touched).toBe(true);
  });

  it('consumes resetValidations before a pending Next without setting an error', () => {
    host.person.setValue('Ada');
    host.person.markAsPending();
    steps()[0].resetValidations();
    steps()[0].next();
    expect(stepper.selectedIndex).toBe(0);
    expect(steps()[0].completed).toBe(false);
    expect(steps()[0].hasError).toBe(false);
  });

  it('derives later validity after a successful Next consumes temporary completion', () => {
    host.person.setValue('Ada');
    steps()[0].resetValidations();
    steps()[0].next();
    expect(stepper.selectedIndex).toBe(1);
    host.person.setValue('');
    headers()[2].click();
    fixture.detectChanges();
    expect(steps()[0].completed).toBe(false);
    expect(stepper.selectedIndex).toBe(1);
  });

  it('checks invalid forms for automatic Next while preserving an explicit completion override for direct CDK navigation', () => {
    steps()[0].completed = true;
    steps()[0].next();
    expect(stepper.selectedIndex).toBe(0);
    expect(steps()[0].completed).toBe(true);
    stepper.next();
    expect(stepper.selectedIndex).toBe(1);
  });

  it('consumes temporary completion before an onNext subscriber can navigate', () => {
    steps()[0].resetValidations();
    let completedDuringAction: boolean | undefined;
    let errorDuringAction: boolean | undefined;
    const handler = jest.fn(() => {
      completedDuringAction = steps()[0].completed;
      errorDuringAction = steps()[0].hasError;
      stepper.next();
    });
    steps()[0].onNext.subscribe(handler);
    steps()[0].next();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(completedDuringAction).toBe(false);
    expect(errorDuringAction).toBe(true);
    expect(stepper.selectedIndex).toBe(0);
  });

  it('lets a consumer completion assignment supersede resetValidations', () => {
    steps()[0].resetValidations();
    steps()[0].completed = false;
    expect(steps()[0].completed).toBe(false);
    stepper.next();
    expect(stepper.selectedIndex).toBe(0);
    steps()[0].completed = true;
    expect(steps()[0].completed).toBe(true);
    stepper.next();
    expect(stepper.selectedIndex).toBe(1);
  });

  it('lets an explicit error supersede temporary suppression without consuming completion', () => {
    steps()[0].resetValidations();
    steps()[0].hasError = true;
    fixture.detectChanges();
    expect(steps()[0].hasError).toBe(true);
    expect(steps()[0].completed).toBe(true);
    expect(headers()[0].querySelector('.step-state-error')).not.toBeNull();
    stepper.next();
    expect(stepper.selectedIndex).toBe(1);
  });

  it('retains temporary error suppression after completed=false until a validated action', () => {
    steps()[0].resetValidations();
    steps()[0].completed = false;
    expect(steps()[0].completed).toBe(false);
    expect(steps()[0].hasError).toBe(false);
    steps()[0].next();
    expect(stepper.selectedIndex).toBe(0);
    expect(steps()[0].hasError).toBe(true);
  });

  it('reflects correction of the form after temporary error suppression has been consumed', () => {
    steps()[0].resetValidations();
    steps()[0].next();
    fixture.detectChanges();
    expect(steps()[0].hasError).toBe(true);
    expect(headers()[0].querySelector('.step-state-error')).not.toBeNull();
    host.person.setValue('Ada');
    fixture.detectChanges();
    expect(steps()[0].hasError).toBe(false);
    expect(headers()[0].querySelector('.step-state-error')).toBeNull();
  });

  it('clears explicit completion before resetting the form emits valueChanges', () => {
    const first = steps()[0];
    first.completed = true;
    let completedDuringReset: boolean | undefined;
    host.person.valueChanges.subscribe(() => (completedDuringReset = first.completed));
    first.reset();
    expect(completedDuringReset).toBe(false);
    expect(first.completed).toBe(false);
  });

  it('retains the inherited completed input transform and updates CDK computed state', () => {
    const completionFixture = TestBed.createComponent(CompletionInputTestHost);
    completionFixture.detectChanges();
    const workflow = completionFixture.componentInstance.stepper;
    const first = workflow.steps.first;
    workflow.next();
    expect(workflow.selectedIndex).toBe(1);
    expect(first.completed).toBe(false);
    expect(first.isNavigable()).toBe(false);
    expect(first.indicatorType()).toBe(STEP_STATE.NUMBER);
    completionFixture.componentRef.setInput('completion', '');
    completionFixture.detectChanges();
    expect(first.completed).toBe(true);
    expect(first.isNavigable()).toBe(true);
    expect(first.indicatorType()).toBe(STEP_STATE.EDIT);
    completionFixture.componentRef.setInput('completion', 'false');
    completionFixture.detectChanges();
    expect(first.completed).toBe(false);
    expect(first.isNavigable()).toBe(false);
    expect(first.indicatorType()).toBe(STEP_STATE.NUMBER);
  });

  it('updates derived completion when stepControl is replaced and follows events from the new control', () => {
    const replacementFixture = TestBed.createComponent(ControlReplacementTestHost);
    replacementFixture.detectChanges();
    const replacementHost = replacementFixture.componentInstance;
    const first = replacementHost.stepper.steps.first;
    first.next();
    replacementFixture.detectChanges();
    expect(first.isNavigable()).toBe(true);
    expect(first.indicatorType()).toBe(STEP_STATE.EDIT);

    const previousControl = replacementHost.control();
    const nextControl = new FormControl('', { nonNullable: true, validators: (control) => Validators.required(control) });
    replacementHost.control.set(nextControl);
    replacementFixture.detectChanges();
    expect(first.completed).toBe(false);
    expect(first.isNavigable()).toBe(false);
    expect(first.indicatorType()).toBe(STEP_STATE.NUMBER);

    nextControl.setValue('Grace');
    replacementFixture.detectChanges();
    expect(first.completed).toBe(true);
    expect(first.isNavigable()).toBe(true);
    previousControl.setValue('');
    replacementFixture.detectChanges();
    expect(first.completed).toBe(true);
    expect(first.isNavigable()).toBe(true);
  });

  it('clears temporary completion on reset before the next validation attempt', () => {
    steps()[0].resetValidations();
    stepper.reset();
    steps()[0].next(false);
    expect(stepper.selectedIndex).toBe(0);
    expect(steps()[0].completed).toBe(false);
    expect(host.person.touched).toBe(false);
  });

  it('allows a disabled control after consuming temporary completion', () => {
    steps()[0].resetValidations();
    host.person.disable();
    steps()[0].next();
    expect(stepper.selectedIndex).toBe(1);
    expect(steps()[0].hasError).toBe(false);
  });

  it('allows an invalid optional step after consuming temporary completion', () => {
    host.optional = true;
    fixture.detectChanges();
    steps()[0].resetValidations();
    steps()[0].next();
    expect(stepper.selectedIndex).toBe(1);
    expect(steps()[0].completed).toBe(false);
  });

  it('lets onHeaderClick own selection and receives the target index', () => {
    completeFirstStep();
    const handler = jest.fn();
    steps()[0].onHeaderClick.subscribe(handler);
    headers()[0].click();
    expect(handler).toHaveBeenCalledWith(0);
    expect(stepper.selectedIndex).toBe(1);
    expect(host.contact.touched).toBe(true);
  });

  it('marks the active form touched when a header selection is blocked', () => {
    headers()[1].click();
    fixture.detectChanges();
    expect(host.person.touched).toBe(true);
    expect(stepper.selectedIndex).toBe(0);
    expect(headers()[0].querySelector('.step-state-error')).not.toBeNull();
  });

  it.each([
    ['Enter', 13],
    [' ', 32],
  ])('uses the same intercepted header action for keyboard %s', (key, keyCode) => {
    completeFirstStep();
    const handler = jest.fn();
    steps()[0].onHeaderClick.subscribe(handler);
    headers()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', keyCode: 36, bubbles: true }));
    headers()[0].dispatchEvent(new KeyboardEvent('keydown', { key, keyCode, bubbles: true }));
    expect(handler).toHaveBeenCalledWith(0);
    expect(stepper.selectedIndex).toBe(1);
    expect(host.contact.touched).toBe(true);
  });

  it('keeps an invalid final step open and emits an attempted Done action', () => {
    completeFirstStep();
    steps()[1].next();
    host.review.setValue('');
    const handler = jest.fn();
    steps()[2].onDone.subscribe(handler);
    steps()[2].completeLast();
    fixture.detectChanges();
    expect(handler).toHaveBeenCalledWith(undefined);
    expect(host.review.touched).toBe(true);
    expect(steps()[2].stepClosed).toBe(false);
    expect(panels()[2].getAttribute('aria-expanded')).toBe('true');
  });

  it('consumes temporary completion before an invalid onDone subscriber runs', () => {
    completeFirstStep();
    steps()[1].next();
    host.review.setValue('');
    steps()[2].resetValidations();
    let completedDuringAction: boolean | undefined;
    let errorDuringAction: boolean | undefined;
    let closedDuringAction: boolean | undefined;
    const handler = jest.fn(() => {
      completedDuringAction = steps()[2].completed;
      errorDuringAction = steps()[2].hasError;
      closedDuringAction = steps()[2].stepClosed;
    });
    steps()[2].onDone.subscribe(handler);
    steps()[2].completeLast();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(completedDuringAction).toBe(false);
    expect(errorDuringAction).toBe(true);
    expect(closedDuringAction).toBe(false);
  });

  it('keeps the final step open when a previously completed required form becomes invalid', () => {
    completeFirstStep();
    steps()[1].next();
    host.person.setValue('');
    steps()[2].completeLast();
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(2);
    expect(steps()[2].stepClosed).toBe(false);
    expect(panels()[2].getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps the final step open while an earlier required form is pending', () => {
    completeFirstStep();
    steps()[1].next();
    host.person.markAsPending();
    steps()[2].completeLast();
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(2);
    expect(steps()[2].stepClosed).toBe(false);
    expect(panels()[2].getAttribute('aria-expanded')).toBe('true');
  });

  it('closes a valid final step, updates ARIA and can reopen it', () => {
    completeFirstStep();
    steps()[1].next();
    steps()[2].completeLast();
    fixture.detectChanges();
    expect(steps()[2].stepClosed).toBe(true);
    expect(panels()[2].getAttribute('aria-expanded')).toBe('false');
    headers()[2].click();
    fixture.detectChanges();
    expect(steps()[2].stepClosed).toBe(false);
    expect(panels()[2].getAttribute('aria-expanded')).toBe('true');
  });

  it('lets a valid onDone subscriber own navigation and receives no payload', () => {
    completeFirstStep();
    steps()[1].next();
    const handler = jest.fn();
    steps()[2].onDone.subscribe(handler);
    const next = jest.spyOn(stepper, 'next');
    steps()[2].completeLast();
    expect(handler).toHaveBeenCalledWith(undefined);
    expect(next).not.toHaveBeenCalled();
    expect(steps()[2].stepClosed).toBe(true);
  });

  it('retains form elements and their values when moving between panels', () => {
    const nameInput = queryElement<HTMLInputElement>(root, 'input[aria-label="Name"]');
    completeFirstStep();
    expect(queryElement(root, 'input[aria-label="Name"]')).toBe(nameInput);
    expect(nameInput.value).toBe('Ada');
    headers()[0].click();
    fixture.detectChanges();
    expect(queryElement(root, 'input[aria-label="Name"]')).toBe(nameInput);
    expect(nameInput.value).toBe('Ada');
  });

  it('resets selection, form values, errors and closed state', () => {
    completeFirstStep();
    steps()[1].next();
    steps()[2].completeLast();
    stepper.reset();
    fixture.detectChanges();
    expect(stepper.selectedIndex).toBe(0);
    expect(host.person.value).toBe('');
    expect(host.person.touched).toBe(false);
    expect(steps().every((step) => !step.stepClosed && !step.hasError && !step.completed)).toBe(true);
    expect(panels()[0].getAttribute('aria-expanded')).toBe('true');
  });

  it('shows the provided error message when validation fails', () => {
    steps()[0].next();
    fixture.detectChanges();
    expect(headers()[0].textContent).toContain('Enter a name');
  });

  it('renders a projected CDK label as a template', () => {
    const labelFixture = TestBed.createComponent(TemplateLabelTestHost);
    labelFixture.detectChanges();
    const header = queryElement(labelFixture.nativeElement as HTMLElement, 'mad-step-header');
    expect(header.querySelector('strong')?.textContent).toBe('Custom label');
    expect(header.textContent).not.toContain('[object Object]');
  });

  it('excludes nested steps and closes the last step of the owning stepper', () => {
    const nestedFixture = TestBed.createComponent(NestedStepperTestHost);
    nestedFixture.detectChanges();
    const outerStepper = nestedFixture.componentInstance.stepper;
    expect(outerStepper.steps.length).toBe(2);
    outerStepper.steps.first.next();
    outerStepper.steps.last.completeLast();
    nestedFixture.detectChanges();
    const outerElement = queryElement(nestedFixture.nativeElement as HTMLElement, 'mad-stepper');
    const outerPanels = Array.from(outerElement.querySelectorAll<HTMLElement>('[role="tabpanel"]')).filter(
      (panel) => panel.closest('mad-stepper') === outerElement,
    );
    expect(outerPanels).toHaveLength(2);
    expect(outerPanels[1].getAttribute('aria-expanded')).toBe('false');
    const innerPanel = queryElement(queryElement(outerElement, 'mad-stepper'), '[role="tabpanel"]');
    expect(innerPanel.getAttribute('aria-expanded')).toBe('true');
  });
});
