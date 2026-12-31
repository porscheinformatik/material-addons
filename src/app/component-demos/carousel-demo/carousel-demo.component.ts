import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ContentNavigationComponent } from '../../components/content-navigation/content-navigation.component';
import { CopyableCodeComponent } from '../../components/copyable-code/copyable-code.component';
import { ExampleViewerComponent } from '../../components/example-viewer/example-viewer.component';
import { Example } from '../../components/example-viewer/example.class';
import { PageSectionComponent } from '../../components/page-section/page-section.component';
import { SectionScrollService } from '../../components/page-section/section-scroll.service';
import { StorybookLinkComponent } from '../../components/storybook-link/storybook-link.component';
import { CarouselBasicComponent } from '../../example-components/carousel-basic/carousel-basic.component';
import { CarouselDemoApiSpecComponent } from './carousel-demo-api-spec/carousel-demo-api-spec.component';

@Component({
  selector: 'app-carousel-demo',
  imports: [
    CarouselDemoApiSpecComponent,
    ContentNavigationComponent,
    CopyableCodeComponent,
    ExampleViewerComponent,
    PageSectionComponent,
    StorybookLinkComponent,
    TranslatePipe,
  ],
  templateUrl: './carousel-demo.component.html',
  host: { class: 'block font-[Roboto,sans-serif] text-[color:var(--mat-sys-on-surface,var(--demo-text))]' },
})
export class CarouselDemoComponent {
  protected readonly carouselComponent = new Example(CarouselBasicComponent, 'carousel-basic', 'Carousel');
  protected readonly sectionScroll = inject(SectionScrollService);
  protected readonly usageSnippets = [
    {
      code: "import { CarouselComponent, CarouselSlideDirective, CarouselShortTextDirective } from '@porscheinformatik/material-addons';",
      copyTitle: 'Copy import',
    },
    { code: '<mad-carousel>', copyTitle: 'Copy selector' },
    { code: '<div madCarouselSlide>', copyTitle: 'Copy slide directive' },
    { code: '<div madCarouselSlide madCarouselShortText="Short text">', copyTitle: 'Copy short text directive' },
  ];
}
