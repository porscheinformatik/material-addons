import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { Example } from '../../components/example-viewer/example.class';
import { NumericFieldWrapperComponent } from '../../example-components/numeric-field-wrapper/numeric-field-wrapper.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { NumericFieldDemoApiSpecComponent } from './numeric-field-demo-api-spec/numeric-field-demo-api-spec.component';

@Component({
  selector: 'app-numeric-field-demo',
  templateUrl: './numeric-field-demo.component.html',
  imports: [
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    NumericFieldDemoApiSpecComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class NumericFieldDemoComponent {
  protected readonly numericFieldWrapperComponent = new Example(
    NumericFieldWrapperComponent,
    'numeric-field-wrapper',
    'Numeric form field wrapper',
  );
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { NumericFieldDirective } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<input type="text" madNumericField />', copyTitle: 'Copy directive usage' },
  ];
}
