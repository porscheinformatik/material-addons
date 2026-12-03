import { Component, signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ThrottleClickDirective } from './throttle-click.directive';

@Component({
  imports: [ThrottleClickDirective],
  template: `
    <div (click)="parentClicks = parentClicks + 1">
      <button type="button" id="default" madThrottleClick (throttleClick)="received.push($event)">Default</button>
      <button type="button" id="custom" madThrottleClick [throttleTime]="duration()" (throttleClick)="received.push($event)">Custom</button>
    </div>
  `,
})
class TestHostComponent {
  readonly duration = signal(1000);
  readonly received: MouseEvent[] = [];
  parentClicks = 0;
}

describe(ThrottleClickDirective.name, () => {
  function mount(): { host: TestHostComponent; click: (id: string) => MouseEvent; destroy: () => void } {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return {
      host: fixture.componentInstance,
      click: (id) => {
        const button = root.querySelector<HTMLButtonElement>(id);
        if (!button) {
          throw new Error(`Missing test button: ${id}`);
        }
        const event = new MouseEvent('click', { bubbles: true, cancelable: true });
        button.dispatchEvent(event);
        return event;
      },
      destroy: () => fixture.destroy(),
    };
  }

  it('emits immediately, drops repeated clicks, and accepts a new click after 300 ms', fakeAsync(() => {
    const { host, click, destroy } = mount();
    const first = click('#default');
    expect(host.received).toEqual([first]);
    expect(host.received[0]).toBe(first);

    tick(299);
    click('#default');
    tick(1);
    expect(host.received).toEqual([first]);

    const next = click('#default');
    expect(host.received).toEqual([first, next]);
    destroy();
  }));

  it('uses the supplied throttle window', fakeAsync(() => {
    const { host, click, destroy } = mount();
    const first = click('#custom');
    tick(300);
    click('#custom');
    tick(699);
    click('#custom');
    expect(host.received).toEqual([first]);

    tick(1);
    const next = click('#custom');
    expect(host.received).toEqual([first, next]);
    destroy();
  }));

  it('prevents the default action and stops bubbling for accepted and discarded clicks', fakeAsync(() => {
    const { host, click, destroy } = mount();
    const accepted = click('#default');
    const discarded = click('#default');

    expect(accepted.defaultPrevented).toBe(true);
    expect(discarded.defaultPrevented).toBe(true);
    expect(host.parentClicks).toBe(0);
    expect(host.received).toEqual([accepted]);
    destroy();
  }));
});
