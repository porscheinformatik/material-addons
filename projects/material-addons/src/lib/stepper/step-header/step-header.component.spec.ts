import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StepHeaderComponent } from './step-header.component';
import { FocusMonitor, FocusOrigin } from '@angular/cdk/a11y';
import { DebugElement } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { By } from '@angular/platform-browser';

describe('StepHeaderComponent', () => {
  let fixture: ComponentFixture<StepHeaderComponent>;
  let component: StepHeaderComponent;
  let de: DebugElement;
  let focusMonitor: FocusMonitor;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StepHeaderComponent, MatIconModule],
      providers: [FocusMonitor],
    }).compileComponents();

    fixture = TestBed.createComponent(StepHeaderComponent);
    component = fixture.componentInstance;
    focusMonitor = TestBed.inject(FocusMonitor);
    de = fixture.debugElement;
    component.index = 2;
    component.label = 'Test Label';
    component.completed = false;
    component.hasError = false;
    component.selected = false;
    component.closed = false;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeDefined();
  });

  it('should show the correct index', () => {
    const indexSpan = de.query(By.css('[data-testid="step-number"]'));
    expect(indexSpan.nativeElement.textContent).toEqual('3.');
  });

  it('should show the correct label', () => {
    const labelDiv = de.query(By.css('[data-testid="step-label"]'));
    expect(labelDiv.nativeElement.textContent.trim()).toEqual('Test Label');
  });

  it('associates standalone headers with distinct error messages without consumer IDs', () => {
    const second = TestBed.createComponent(StepHeaderComponent);
    for (const header of [fixture, second]) {
      header.componentRef.setInput('hasError', true);
      header.componentRef.setInput('errorMessage', 'Check this step');
      header.detectChanges();
      const element: HTMLElement = header.nativeElement;
      const message = element.querySelector('.header-error');
      expect(message?.id).toBe(element.getAttribute('aria-describedby'));
    }
    expect(fixture.nativeElement.getAttribute('aria-describedby')).not.toBe(second.nativeElement.getAttribute('aria-describedby'));
  });

  it.each([undefined, ''])('supports an error state with an absent or empty header message (%p)', (errorMessage) => {
    fixture.componentRef.setInput('hasError', true);
    fixture.componentRef.setInput('errorMessage', errorMessage);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.error-border')).not.toBeNull();
    expect(element.querySelector('mat-icon.red-error')).not.toBeNull();
    expect(element.querySelector('.header-error')).toBeNull();
    expect(element.hasAttribute('aria-describedby')).toBe(false);
  });

  it('updates the accessible error description when a message is added, changed or removed', () => {
    fixture.componentRef.setInput('hasError', true);
    const element: HTMLElement = fixture.nativeElement;

    for (const errorMessage of ['Check the name', 'Check the email address']) {
      fixture.componentRef.setInput('errorMessage', errorMessage);
      fixture.detectChanges();

      const message = element.querySelector('.header-error');
      expect(message?.textContent).toBe(errorMessage);
      expect(message?.id).toBeTruthy();
      expect(element.getAttribute('aria-describedby')).toBe(message?.id);
    }

    fixture.componentRef.setInput('errorMessage', '');
    fixture.detectChanges();
    expect(element.querySelector('.error-border')).not.toBeNull();
    expect(element.querySelector('.header-error')).toBeNull();
    expect(element.hasAttribute('aria-describedby')).toBe(false);
  });

  it('should return step-state-neutral when state is NUMBER, and completed and hasError are false', () => {
    component.completed = false;
    component.hasError = false;
    fixture.detectChanges();
    expect(component.getCssForState()).toBe('step-state-neutral');
  });

  it('should return step-state-complete when completed is true', () => {
    component.completed = true;
    fixture.detectChanges();
    expect(component.getCssForState()).toBe('step-state-complete');
  });

  it('should return step-state-error when hasError is true', () => {
    component.hasError = true;
    fixture.detectChanges();
    expect(component.getCssForState()).toBe('step-state-error');
  });

  it('should show check icon when completed is true', () => {
    component.completed = true;
    fixture.detectChanges();
    expect(component.getIcon()).toBe('check_circle_outline');
  });

  it('should return "error_outline" icon when hasError is true', () => {
    component.hasError = true;
    fixture.detectChanges();
    expect(component.getIcon()).toBe('error_outline');
  });

  it('should return an empty string when neither completed nor hasError is true', () => {
    component.completed = false;
    component.hasError = false;
    fixture.detectChanges();
    expect(component.getIcon()).toBe('');
  });

  it('should focus via focus monitor when origin is present', () => {
    const spy = jest.spyOn(focusMonitor, 'focusVia');
    const mockOrigin: FocusOrigin = 'program';
    component.focus(mockOrigin);
    expect(spy).toHaveBeenCalled();
  });

  it('should focus via native element when origin is not present', () => {
    const spy = jest.spyOn(component._elementRef.nativeElement, 'focus');
    component.focus();
    expect(spy).toHaveBeenCalled();
  });

  it('should apply default header class when not selected or closed', () => {
    component.selected = false;
    component.closed = true;
    fixture.detectChanges();

    const headerDiv = de.query(By.css('.header'));
    expect(headerDiv.nativeElement.classList).toContain('header-default');
  });

  it('updates header, status and icon classes when inputs change', () => {
    const element: HTMLElement = fixture.nativeElement;
    for (const state of [
      { selected: true, closed: false, completed: false, hasError: true },
      { selected: true, closed: false, completed: true, hasError: false },
      { selected: true, closed: false, completed: true, hasError: true },
      { selected: true, closed: true, completed: false, hasError: false },
      { selected: false, closed: false, completed: false, hasError: false },
    ]) {
      for (const [name, value] of Object.entries(state)) {
        fixture.componentRef.setInput(name, value);
      }
      fixture.detectChanges();

      const header = element.querySelector('.header');
      expect(header?.classList.contains('header-selected')).toBe(state.selected && !state.closed);
      expect(header?.classList.contains('header-default')).toBe(!state.selected || state.closed);
      expect(header?.classList.contains('error-border')).toBe(state.hasError);
      expect(header?.classList.contains('check-border')).toBe(!state.hasError);
      expect(element.querySelector('.step-state-complete') !== null).toBe(state.completed);
      expect(element.querySelector('.step-state-error') !== null).toBe(!state.completed && state.hasError);
      expect(element.querySelector('.step-state-neutral') !== null).toBe(!state.completed && !state.hasError);
      expect(element.querySelector('mat-icon.green-check') !== null).toBe(state.completed);
      expect(element.querySelector('mat-icon.red-error') !== null).toBe(!state.completed && state.hasError);
      expect(element.querySelector('[data-testid="step-number"]') !== null).toBe(!state.completed && !state.hasError);
    }
  });
});
