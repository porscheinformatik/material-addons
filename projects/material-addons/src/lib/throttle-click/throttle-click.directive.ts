import { Directive, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Subject, type Subscription } from 'rxjs';
import { throttleTime } from 'rxjs/operators';

@Directive({
  selector: '[madThrottleClick]',
  standalone: true,
  host: { '(click)': 'clickEvent($event)' },
})
export class ThrottleClickDirective implements OnInit, OnDestroy {
  @Input() throttleTime = 300;
  @Output() throttleClick = new EventEmitter();
  private readonly clicks = new Subject<Event>();
  private subscription?: Subscription;

  clickEvent(event: any): void {
    const click = event as Event;
    click.preventDefault();
    click.stopPropagation();
    this.clicks.next(click);
  }

  ngOnInit(): void {
    this.subscription = this.clicks.pipe(throttleTime(this.throttleTime)).subscribe((e) => this.throttleClick.emit(e));
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
