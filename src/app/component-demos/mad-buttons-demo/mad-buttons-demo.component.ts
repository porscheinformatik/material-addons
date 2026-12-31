import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { Example } from '../../components/example-viewer/example.class';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { MadButtonGroupComponent } from '../../example-components/mad-button-group/mad-button-group.component';
import { MadButtonsComponent } from '../../example-components/mad-buttons/mad-buttons.component';
import { MadButtonsDemoApiSpecComponent } from './mad-buttons-demo-api-spec/mad-buttons-demo-api-spec.component';
import { MadButtonsDemoColorSpecComponent } from './mad-buttons-demo-color-spec/mad-buttons-demo-color-spec.component';

@Component({
  selector: 'app-mad-buttons-demo',
  templateUrl: './mad-buttons-demo.component.html',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    MadButtonsDemoApiSpecComponent,
    MadButtonsDemoColorSpecComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class MadButtonsDemoComponent {
  protected readonly madButtonsComponent = new Example(MadButtonsComponent, 'mad-buttons', 'Material Addons Buttons');
  protected readonly madButtonGroupComponent = new Example(MadButtonGroupComponent, 'mad-button-group', 'Material Button Group');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { ButtonModule } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-primary-button>', copyTitle: 'Copy selector' },
  ];
}
