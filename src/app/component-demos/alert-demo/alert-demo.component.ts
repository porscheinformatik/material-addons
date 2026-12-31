import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { Example } from '../../components/example-viewer/example.class';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { AlertsComponent } from '../../example-components/alerts/alerts.component';
import { AlertDemoApiSpecComponent } from './alert-demo-api-spec/alert-demo-api-spec.component';

@Component({
  selector: 'app-alert-demo',
  imports: [
    AlertDemoApiSpecComponent,
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  templateUrl: './alert-demo.component.html',
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class AlertDemoComponent {
  protected readonly alertsComponent = new Example(AlertsComponent, 'alerts', 'Alerts');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { AlertComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-alert>', copyTitle: 'Copy selector' },
  ];
}
