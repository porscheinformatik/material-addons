import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DemoTitleStrategy } from '../services/demo-title.strategy';

@Component({
  selector: 'app-example-components-layout',
  templateUrl: './example-components-layout.component.html',
  imports: [RouterOutlet],
})
export class ExampleComponentsLayoutComponent {
  readonly pageTitle = inject(DemoTitleStrategy).title;
}
