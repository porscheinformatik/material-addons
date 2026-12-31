import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { Example } from '../../components/example-viewer/example.class';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { CardEditableComponent } from '../../example-components/card-editable/card-editable.component';
import { CardExpandableComponent } from '../../example-components/card-expandable/card-expandable.component';
import { CardReactiveFormEditableComponent } from '../../example-components/card-reactive-form-editable/card-reactive-form-editable.component';
import { CardReadonlyComponent } from '../../example-components/card-readonly/card-readonly.component';
import { CardWithoutTitleComponent } from '../../example-components/card-without-title/card-without-title.component';
import { CardDemoApiSpecComponent } from './card-demo-api-spec/card-demo-api-spec.component';

@Component({
  selector: 'app-card-demo',
  templateUrl: './card-demo.component.html',
  imports: [
    CardDemoApiSpecComponent,
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class CardDemoComponent {
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    { code: "import { CardComponent } from '@porscheinformatik/material-addons';", copyTitle: 'Copy import' },
    { code: '<mad-card>', copyTitle: 'Copy selector' },
  ];
  protected readonly examples = [
    { label: 'Basic editable card example', example: new Example(CardEditableComponent, 'card-editable', 'Editable Card Wrapper') },
    { label: 'Readonly card example', example: new Example(CardReadonlyComponent, 'card-readonly', 'Readonly Card Wrapper') },
    {
      label: 'Expandable / collapsible card example',
      example: new Example(CardExpandableComponent, 'card-expandable', 'Expandable Card Wrapper'),
    },
    {
      label: 'Editable card with reactive form content',
      example: new Example(CardReactiveFormEditableComponent, 'card-reactive-form-editable', 'Reactive Form Editable Card Wrapper'),
    },
    { label: 'Card without title', example: new Example(CardWithoutTitleComponent, 'card-without-title', 'Card without a Title') },
  ];
}
