import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { DemoTitleStrategy } from '../services/demo-title.strategy';

@Component({
  selector: 'app-example-components-layout',
  templateUrl: './example-components-layout.component.html',
  imports: [RouterOutlet],
})
export class ExampleComponentsLayoutComponent {
  readonly pageTitle = inject(DemoTitleStrategy).title;
  readonly showPageTitle = signal(true);
  private readonly route = inject(ActivatedRoute);

  onActivate(): void {
    this.showPageTitle.set(!this.route.firstChild?.snapshot.data.pageOwnsTitle);
  }
}
