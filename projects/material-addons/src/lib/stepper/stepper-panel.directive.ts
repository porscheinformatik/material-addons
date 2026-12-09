import { afterRenderEffect, Directive, ElementRef, inject, input, output } from '@angular/core';

/** Observes the native expansion transition without recreating projected forms. */
@Directive({
  selector: '[madStepperPanel]',
  host: {
    '[class.step-panel-expanded]': 'expanded()',
    '[attr.inert]': 'expanded() ? null : ""',
    '[attr.aria-hidden]': '!expanded()',
  },
})
export class StepperPanelDirective {
  readonly expanded = input.required<boolean>({ alias: 'madStepperPanel' });
  readonly transitionDone = output<void>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterRenderEffect({
      read: (onCleanup) => {
        if (!this.expanded()) {
          return;
        }

        let cancelled = false;
        onCleanup(() => (cancelled = true));
        void this.waitForOpening(() => cancelled || !this.expanded());
      },
    });
  }

  private transitionPromises(): Promise<Animation>[] {
    return (this.element.nativeElement.getAnimations?.() ?? [])
      .filter((animation) => 'transitionProperty' in animation && animation.transitionProperty === 'grid-template-rows')
      .map((animation) => animation.finished);
  }

  private async waitForOpening(cancelled: () => boolean): Promise<void> {
    const observed = new Set<Promise<Animation>>();
    let pendingTransitions = this.transitionPromises();

    while (!cancelled()) {
      pendingTransitions.forEach((transition) => observed.add(transition));
      // Even an opening without motion completes after rendering, asynchronously.
      await Promise.allSettled(pendingTransitions);
      if (cancelled()) {
        return;
      }

      // Cancellation can mean reduced motion or a replacement transition, not
      // necessarily a closed panel. Re-read native transitions before reporting.
      pendingTransitions = this.transitionPromises().filter((transition) => !observed.has(transition));
      if (!pendingTransitions.length) {
        this.transitionDone.emit();
        return;
      }
    }
  }
}
