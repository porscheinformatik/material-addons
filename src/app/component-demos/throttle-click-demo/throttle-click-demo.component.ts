import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { Example } from '../../components/example-viewer/example.class';
import { ThrottleClickComponent } from '../../example-components/throttle-click/throttle-click.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { ThrottleClickDemoApiSpecComponent } from './throttle-click-demo-api-spec/throttle-click-demo-api-spec.component';

@Component({
  selector: 'app-throttle-click-demo',
  templateUrl: './throttle-click-demo.component.html',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    ThrottleClickDemoApiSpecComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class ThrottleClickDemoComponent {
  protected readonly throttleClickComponent = new Example(ThrottleClickComponent, 'throttle-click', 'Throttle Click - Directive');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    {
      code: "import { ThrottleClickDirective } from '@porscheinformatik/material-addons';",
      copyTitle: 'Copy import',
    },
    {
      code: '<button type="button" madThrottleClick (throttleClick)="save()">Save</button>',
      copyTitle: 'Copy selector',
    },
  ];
}
