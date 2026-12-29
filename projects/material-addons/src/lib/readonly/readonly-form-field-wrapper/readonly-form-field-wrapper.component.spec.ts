import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { By } from '@angular/platform-browser';
import { ReadOnlyFormFieldWrapperComponent } from './readonly-form-field-wrapper.component';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, ReadOnlyFormFieldWrapperComponent],
  template: `
    <form [formGroup]="form">
      @if (bindValue) {
        <mad-readonly-form-field-wrapper [readonly]="readOnly()" [value]="wrapperValue">
          <mat-form-field>
            <mat-label>{{ label() }}</mat-label>
            <input matInput formControlName="name" />
          </mat-form-field>
        </mad-readonly-form-field-wrapper>
      } @else {
        <mad-readonly-form-field-wrapper [readonly]="readOnly()">
          <mat-form-field>
            <mat-label>{{ label() }}</mat-label>
            <input matInput formControlName="name" />
          </mat-form-field>
        </mad-readonly-form-field-wrapper>
      }
    </form>
  `,
})
class TestHostComponent {
  bindValue = false;
  useExplicitValue = false;
  explicitValue: unknown;
  readonly name = new FormControl('Anna', { nonNullable: true });
  readonly form = new FormGroup({ name: this.name });
  readonly readOnly = signal(true);
  readonly label = signal('Name');

  get wrapperValue(): unknown {
    return this.useExplicitValue ? this.explicitValue : this.name.value.toUpperCase();
  }
}

describe('ReadOnlyFormFieldWrapperComponent', () => {
  const originalResizeObserver = window.ResizeObserver;

  beforeAll(() => {
    window.ResizeObserver = class implements ResizeObserver {
      observe(): void {
        // Layout is outside this jsdom test.
      }
      unobserve(): void {
        // No observer was attached.
      }
      disconnect(): void {
        // No observer was attached.
      }
    };
  });

  afterAll(() => {
    window.ResizeObserver = originalResizeObserver;
  });

  it('preserves imperative input writes and the EventEmitter payload across readonly mode changes', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const wrapper = fixture.debugElement.query(By.directive(ReadOnlyFormFieldWrapperComponent))
      .componentInstance as ReadOnlyFormFieldWrapperComponent;
    const onSuffixClick = jest.fn();
    wrapper.suffixClickedEmitter.subscribe(onSuffixClick);
    wrapper.value = 'Custom name';
    wrapper.suffix = 'info';

    const host = fixture.componentInstance;
    host.readOnly.set(false);
    fixture.detectChanges();
    host.label.set('Full name');
    host.readOnly.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector<HTMLInputElement>('mad-readonly-form-field input')?.value).toBe('Custom name');
    expect(element.querySelector('mad-readonly-form-field mat-label')?.textContent).toBe('Full name');
    element.querySelector<HTMLElement>('[data-cy="suffix-icon"]')?.click();
    expect(onSuffixClick).toHaveBeenCalledWith(null);
    expect(host.name.value).toBe('Anna');
  });

  it.each([
    { scenario: 'without an explicit value', bindValue: false },
    { scenario: 'with an explicit value', bindValue: true },
  ])('shows the latest value after repeated edit cycles $scenario', async ({ bindValue }) => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const host = fixture.componentInstance;
    host.bindValue = bindValue;
    const element = fixture.nativeElement as HTMLElement;
    async function render(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
    }

    function getVisibleInput(selector: string): HTMLInputElement {
      const input = element.querySelector<HTMLInputElement>(selector);
      if (!input) {
        throw new Error(`Missing input: ${selector}`);
      }
      expect(input.closest('[hidden]')).toBeNull();
      return input;
    }

    function expectReadonlyValue(value: string): void {
      const wrapper = fixture.debugElement.query(By.directive(ReadOnlyFormFieldWrapperComponent))
        .componentInstance as ReadOnlyFormFieldWrapperComponent;
      expect(getVisibleInput('mad-readonly-form-field input').value).toBe(value);
      expect(wrapper.value).toBe(bindValue ? value : undefined);
    }

    await render();
    expectReadonlyValue(bindValue ? 'ANNA' : 'Anna');
    expect(host.name.pristine).toBe(true);
    expect(host.name.untouched).toBe(true);

    for (const value of ['Maria', 'Eva']) {
      const wasDirty = host.name.dirty;
      const wasTouched = host.name.touched;
      const previousValue = host.name.value;

      host.readOnly.set(false);
      await render();
      const input = getVisibleInput('input[formControlName="name"]');
      expect(input.value).toBe(previousValue);
      expect(host.name.dirty).toBe(wasDirty);
      expect(host.name.touched).toBe(wasTouched);

      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new FocusEvent('blur'));
      await render();
      expect(host.name.value).toBe(value);
      expect(host.name.dirty).toBe(true);
      expect(host.name.touched).toBe(true);

      host.readOnly.set(true);
      await render();
      expectReadonlyValue(bindValue ? value.toUpperCase() : value);
      expect(host.name.value).toBe(value);
      expect(host.name.dirty).toBe(true);
      expect(host.name.touched).toBe(true);
    }
  });

  it.each([
    { value: false, displayedValue: 'false' },
    { value: 0, displayedValue: '0' },
    { value: '', displayedValue: '-' },
  ])('uses the explicit value $value instead of inferring the form value', async ({ value, displayedValue }) => {
    const fixture = TestBed.createComponent(TestHostComponent);
    const host = fixture.componentInstance;
    host.bindValue = true;
    host.useExplicitValue = true;
    host.explicitValue = value;
    fixture.detectChanges();
    await fixture.whenStable();

    const wrapper = fixture.debugElement.query(By.directive(ReadOnlyFormFieldWrapperComponent))
      .componentInstance as ReadOnlyFormFieldWrapperComponent;
    const element = fixture.nativeElement as HTMLElement;
    expect(wrapper.value).toBe(value);
    expect(element.querySelector<HTMLInputElement>('mad-readonly-form-field input')?.value).toBe(displayedValue);
  });
});
