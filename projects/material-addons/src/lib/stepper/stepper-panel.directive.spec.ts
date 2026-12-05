import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StepperPanelDirective } from './stepper-panel.directive';

@Component({
  imports: [StepperPanelDirective],
  template: '<div [madStepperPanel]="expanded()" (transitionDone)="done()"><input value="retained" /></div>',
})
class PanelHost {
  readonly expanded = signal(false);
  readonly done = jest.fn();
}

describe('StepperPanelDirective', () => {
  let fixture: ComponentFixture<PanelHost>;
  let panel: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(PanelHost);
    const element = (fixture.nativeElement as HTMLElement).querySelector('div');
    if (!element) {
      throw new Error('Missing stepper panel');
    }
    panel = element;
  });

  it('keeps collapsed content mounted but inert and hidden from assistive technology', () => {
    fixture.detectChanges();
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(panel.getAttribute('aria-hidden')).toBe('true');
    expect(panel.querySelector('input')?.value).toBe('retained');
  });

  it('reports opening without a transition, including reduced motion', async () => {
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(panel.classList.contains('step-panel-expanded')).toBe(true);
    expect(fixture.componentInstance.done).toHaveBeenCalledTimes(1);
  });

  it('waits for the native grid transition and ignores unrelated animations', async () => {
    let finish: () => void = () => undefined;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    Object.defineProperty(panel, 'getAnimations', {
      value: () => [
        { transitionProperty: 'grid-template-rows', finished },
        { transitionProperty: 'opacity', finished: new Promise<void>(() => undefined) },
      ],
    });
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();
    expect(fixture.componentInstance.done).not.toHaveBeenCalled();
    finish();
    await fixture.whenStable();
    expect(fixture.componentInstance.done).toHaveBeenCalledTimes(1);
  });

  it('does not report a stale opening after collapse', async () => {
    let finish: () => void = () => undefined;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    Object.defineProperty(panel, 'getAnimations', {
      value: () => [{ transitionProperty: 'grid-template-rows', finished }],
    });
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();
    fixture.componentInstance.expanded.set(false);
    fixture.detectChanges();
    finish();
    await fixture.whenStable();
    expect(fixture.componentInstance.done).not.toHaveBeenCalled();
  });

  it('reports an open panel when its movement is cancelled without closing it', async () => {
    const finished = Promise.reject(new Error('cancelled'));
    Object.defineProperty(panel, 'getAnimations', {
      value: () => [{ transitionProperty: 'grid-template-rows', finished }],
    });
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.done).toHaveBeenCalledTimes(1);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.done).toHaveBeenCalledTimes(1);
  });

  it('waits for a replacement transition after cancellation', async () => {
    let cancel: () => void = () => undefined;
    let finish: () => void = () => undefined;
    const first = new Promise<void>((_resolve, reject) => (cancel = () => reject(new Error('replaced'))));
    const second = new Promise<void>((resolve) => (finish = resolve));
    let transitions = [{ transitionProperty: 'grid-template-rows', finished: first }];
    Object.defineProperty(panel, 'getAnimations', { value: () => transitions });
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();

    transitions = [{ transitionProperty: 'grid-template-rows', finished: second }];
    cancel();
    await Promise.resolve();
    await Promise.resolve();
    expect(fixture.componentInstance.done).not.toHaveBeenCalled();
    finish();
    await fixture.whenStable();
    expect(fixture.componentInstance.done).toHaveBeenCalledTimes(1);
  });

  it('does not emit when destroyed while a native transition is pending', async () => {
    let finish: () => void = () => undefined;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    Object.defineProperty(panel, 'getAnimations', {
      value: () => [{ transitionProperty: 'grid-template-rows', finished }],
    });
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();
    fixture.destroy();
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(fixture.componentInstance.done).not.toHaveBeenCalled();
  });

  it('reports only the latest opening when rapidly closing and reopening', async () => {
    let finishFirst: () => void = () => undefined;
    let finishSecond: () => void = () => undefined;
    const first = new Promise<void>((resolve) => (finishFirst = resolve));
    const second = new Promise<void>((resolve) => (finishSecond = resolve));
    let transitions = [{ transitionProperty: 'grid-template-rows', finished: first }];
    Object.defineProperty(panel, 'getAnimations', { value: () => transitions });
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();
    fixture.componentInstance.expanded.set(false);
    fixture.detectChanges();
    transitions = [{ transitionProperty: 'grid-template-rows', finished: second }];
    fixture.componentInstance.expanded.set(true);
    fixture.detectChanges();
    finishFirst();
    await Promise.resolve();
    await Promise.resolve();
    expect(fixture.componentInstance.done).not.toHaveBeenCalled();
    finishSecond();
    await fixture.whenStable();
    expect(fixture.componentInstance.done).toHaveBeenCalledTimes(1);
  });
});
