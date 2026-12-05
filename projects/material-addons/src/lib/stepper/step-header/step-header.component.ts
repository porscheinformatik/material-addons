import { CdkStepHeader, CdkStepLabel } from '@angular/cdk/stepper';
import { AfterViewInit, Component, Input, OnDestroy, ViewEncapsulation } from '@angular/core';
import { FocusMonitor, FocusOrigin } from '@angular/cdk/a11y';
import { MatIconModule } from '@angular/material/icon';
import { NgTemplateOutlet } from '@angular/common';

let nextErrorId = 0;

@Component({
  selector: 'mad-step-header',
  templateUrl: './step-header.component.html',
  styleUrls: ['./step-header.component.scss'],
  inputs: ['color'],
  host: {
    class: 'mad-step-header',
    role: 'tab',
    '[attr.aria-describedby]': 'hasError && errorMessage ? errorId : null',
  },
  encapsulation: ViewEncapsulation.None,
  imports: [NgTemplateOutlet, MatIconModule],
})
export class StepHeaderComponent extends CdkStepHeader implements AfterViewInit, OnDestroy {
  @Input()
  index: number;

  @Input()
  label: string | CdkStepLabel;

  @Input()
  stepControl: unknown;

  @Input() errorMessage: string;

  @Input() selected: boolean;

  @Input() active: boolean;

  @Input() optional: boolean;

  @Input() hasError: boolean;

  @Input() completed: boolean;

  @Input() closed: boolean;

  constructor(private _focusMonitor: FocusMonitor) {
    super();
  }

  ngAfterViewInit(): void {
    this._focusMonitor.monitor(this._elementRef, true);
  }

  ngOnDestroy(): void {
    this._focusMonitor.stopMonitoring(this._elementRef);
  }

  /** Focuses the step header. */
  focus(origin?: FocusOrigin, options?: FocusOptions): void {
    if (origin) {
      this._focusMonitor.focusVia(this._elementRef, origin, options);
    } else {
      this._elementRef.nativeElement.focus(options);
    }
  }

  protected get labelTemplate() {
    return this.label instanceof CdkStepLabel ? this.label.template : null;
  }

  protected readonly errorId = `mad-step-error-${nextErrorId++}`;

  getCssForState(): string {
    if (this.completed) {
      return 'step-state-complete';
    }
    if (this.hasError) {
      return 'step-state-error';
    }
    return 'step-state-neutral';
  }

  getIcon(): string {
    if (this.completed) {
      return 'check_circle_outline';
    } else if (this.hasError) {
      return 'error_outline';
    }
    return '';
  }
}
