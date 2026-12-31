import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BreadcrumbDemoApiSpecComponent } from './breadcrumb-demo-api-spec/breadcrumb-demo-api-spec.component';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { Example } from '../../components/example-viewer/example.class';
import { BreadcrumbsComponent } from '../../example-components/breadcrumbs/breadcrumbs.component';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';

@Component({
  selector: 'app-breadcrumb-demo',
  imports: [
    BreadcrumbDemoApiSpecComponent,
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  templateUrl: './breadcrumb-demo.component.html',
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class BreadcrumbDemoComponent {
  protected readonly breadcrumbsComponent = new Example(BreadcrumbsComponent, 'breadcrumbs', 'Breadcrumbs');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { BreadcrumbComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-breadcrumb>', copyTitle: 'Copy selector' },
  ];
}
