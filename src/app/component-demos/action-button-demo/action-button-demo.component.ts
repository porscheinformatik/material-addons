import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { MaterialActionButtonComponent } from '@porscheinformatik/material-addons';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { Example } from '../../components/example-viewer/example.class';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { ActionButtonComponent } from '../../example-components/action-button/action-button.component';
import { ActionButtonDemoApiSpecComponent } from './action-button-demo-api-spec/action-button-demo-api-spec.component';

@Component({
  selector: 'app-action-button-demo',
  templateUrl: './action-button-demo.component.html',
  imports: [
    ActionButtonDemoApiSpecComponent,
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    MaterialActionButtonComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class ActionButtonDemoComponent {
  protected readonly actionButtonComponent = new Example(ActionButtonComponent, 'action-button', 'Action button - Position is unset');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { MaterialActionButtonComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-material-action-button>', copyTitle: 'Copy selector' },
  ];
}
